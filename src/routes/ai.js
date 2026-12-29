const express = require("express");
const aiRouter = express.Router();
const rateLimit = require("express-rate-limit");
const { userAuth } = require("../middlewares/userAuth");
const { generateResponse } = require("../config/gemini");
const User = require("../models/user");
const ConnectionRequest = require("../models/connectionRequest");
const AppError = require("../utils/AppError");
const { visibleTo } = require("../utils/demo");

// AI-specific rate limiter — 20 requests per 15 minutes per IP
const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: "AI rate limit reached. Try again later." },
});

aiRouter.use(aiLimiter);

// ─────────────────────────────────────────────────────
// 1. AI Developer Match
// ─────────────────────────────────────────────────────
aiRouter.post("/match", userAuth, async (req, res, next) => {
  try {
    const me = req.user;
    if (!me.skills || me.skills.length === 0) {
      throw new AppError("Add skills to your profile first to get AI matches", 400);
    }

    // Get potential matches (users not already connected)
    const connections = await ConnectionRequest.find({
      $or: [{ fromUserId: me._id }, { toUserId: me._id }],
    }).select("fromUserId toUserId");

    const exclude = new Set();
    connections.forEach((c) => {
      exclude.add(c.fromUserId.toString());
      exclude.add(c.toUserId.toString());
    });

    const candidates = await User.find({
      ...visibleTo(me),
      _id: { $nin: [...exclude], $ne: me._id },
    })
      .select("firstName lastName skills about githubUrl")
      .limit(15);

    if (candidates.length === 0) {
      return res.json({ success: true, data: { analysis: "No new developers to match with right now. Check back soon!" } });
    }

    const prompt = `My profile:
Name: ${me.firstName} ${me.lastName}
Skills: ${me.skills.join(", ")}
About: ${me.about || "Not provided"}

Potential collaborators:
${candidates.map((c, i) => `${i + 1}. ${c.firstName} ${c.lastName} — Skills: ${c.skills?.join(", ") || "none"} — About: ${c.about || "N/A"}`).join("\n")}

Rank the top 5 best collaborators for me. For each, explain:
- Compatibility score (1-10)
- Why we'd work well together
- What we could build together
- Complementary skill gaps we fill for each other

Be specific and reference actual skills. Format with markdown.`;

    const analysis = await generateResponse(prompt,
      "You are an AI matchmaker for software developers. Analyze skill compatibility, complementary strengths, and collaboration potential. Be encouraging but honest."
    );

    res.json({
      success: true,
      data: {
        analysis,
        candidateCount: candidates.length,
        yourSkills: me.skills,
      },
    });
  } catch (error) {
    next(error);
  }
});

// ─────────────────────────────────────────────────────
// 2. AI Bio Generator
// ─────────────────────────────────────────────────────
aiRouter.post("/bio", userAuth, async (req, res, next) => {
  try {
    const me = req.user;
    const { tone = "professional" } = req.body; // professional, casual, creative

    const prompt = `Generate a developer bio for:
Name: ${me.firstName} ${me.lastName}
Skills: ${me.skills?.join(", ") || "Not specified"}
Current bio: ${me.about || "None"}
GitHub: ${me.githubUrl || "N/A"}
Tone: ${tone}

Generate 3 different bio options (2-3 sentences each). Number them 1, 2, 3.
Make them engaging, keyword-rich, and suitable for a developer networking platform.
Do NOT use generic filler — make each one distinct and personality-driven.`;

    const bio = await generateResponse(prompt,
      "You are a personal branding expert for tech professionals. Write bios that are concise, impactful, and highlight technical expertise naturally."
    );

    res.json({ success: true, data: { bio, tone } });
  } catch (error) {
    next(error);
  }
});

// ─────────────────────────────────────────────────────
// 3. AI Chat Assistant
// ─────────────────────────────────────────────────────
aiRouter.post("/chat-assist", userAuth, async (req, res, next) => {
  try {
    const { message, context = "" } = req.body;
    if (!message || !message.trim()) {
      throw new AppError("Message is required", 400);
    }

    const prompt = `${context ? `Chat context:\n${context}\n\n---\n\n` : ""}User request: ${message}

Provide a helpful, concise response. If the request involves code:
- Use proper markdown code blocks with language tags
- Keep explanations brief but clear
- Include comments in code
If debugging, ask clarifying questions if needed.`;

    const response = await generateResponse(prompt,
      "You are a senior developer assistant embedded in a chat app. You help with: explaining code, generating snippets, debugging suggestions, and answering technical questions. Be concise, practical, and use markdown formatting. Always specify the programming language in code blocks."
    );

    res.json({ success: true, data: { response } });
  } catch (error) {
    next(error);
  }
});

// ─────────────────────────────────────────────────────
// 4. AI Resume / Profile Review
// ─────────────────────────────────────────────────────
aiRouter.post("/resume-review", userAuth, async (req, res, next) => {
  try {
    const me = req.user;

    const prompt = `Review this developer's profile for a tech networking platform:

Name: ${me.firstName} ${me.lastName}
Bio: ${me.about || "Not set"}
Skills: ${me.skills?.join(", ") || "None listed"}
Age: ${me.age || "Not set"}
GitHub: ${me.githubUrl || "Not linked"}
LinkedIn: ${me.linkedinUrl || "Not linked"}
Portfolio: ${me.portfolioUrl || "Not linked"}
Profile Photo: ${me.photoUrl?.includes("default") || !me.photoUrl ? "Default/not uploaded" : "Custom uploaded"}

Provide a thorough profile review:

1. **Profile Strength Score**: X/10
2. **What's Strong**: List specific positives
3. **What's Missing**: List gaps that hurt their profile
4. **Actionable Improvements**: 5 specific things to do right now
5. **Skills Assessment**: Are the listed skills well-rounded? What should they add?
6. **First Impression**: What would a recruiter/fellow dev think in 5 seconds?

Be constructive, specific, and encouraging. Reference their actual data.`;

    const review = await generateResponse(prompt,
      "You are a senior tech recruiter and career coach. Give honest, actionable profile feedback that helps developers stand out. Be specific — don't give generic advice."
    );

    res.json({ success: true, data: { review } });
  } catch (error) {
    next(error);
  }
});

// ─────────────────────────────────────────────────────
// 5. AI Project Recommendations
// ─────────────────────────────────────────────────────
aiRouter.post("/project-ideas", userAuth, async (req, res, next) => {
  try {
    const me = req.user;
    const { focus = "" } = req.body; // optional focus area

    const prompt = `Developer profile:
Name: ${me.firstName} ${me.lastName}
Skills: ${me.skills?.join(", ") || "General programming"}
Bio: ${me.about || "N/A"}
${focus ? `Focus area requested: ${focus}` : ""}

Suggest 5 project ideas they should build next. For each project include:

### Project Name
- **Description**: 2-3 sentences about what it does
- **Tech Stack**: Specific technologies from their skills + 1-2 new ones to learn
- **Key Features**: 3-4 bullet points
- **Difficulty**: Beginner / Intermediate / Advanced
- **Time Estimate**: How long it would take
- **Resume Impact**: Why this impresses recruiters

Projects should be progressively harder (1 = easiest, 5 = most ambitious).
Make them original — avoid generic todo/weather/calculator apps.
Focus on projects that solve real problems and showcase modern tech.`;

    const ideas = await generateResponse(prompt,
      "You are a senior developer and tech mentor. Suggest creative, resume-worthy project ideas that match the developer's skill level while pushing them to grow. Projects should be practical, impressive, and demonstrate real engineering skills."
    );

    res.json({ success: true, data: { ideas, skills: me.skills } });
  } catch (error) {
    next(error);
  }
});

module.exports = aiRouter;
