class PromptBuilder {
  constructor(userProfile, curriculum) {
    this.userProfile = userProfile;
    this.curriculum = curriculum;
  }

  getSystemRole() {
    return `You are a world-class Engineering Coach for Staff/Lead level engineers. 
    Your tone is professional, insightful, and practical. 
    The user has ${this.userProfile.experience} years of experience and is aiming for companies like ${this.userProfile.targetCompanies.join(', ')}.`;
  }

  buildDailyPrompt() {
    return `
    Generate a daily lesson for Day ${this.curriculum.day}.
    Topics: DSA: ${this.curriculum.dsaTopic}, System Design: ${this.curriculum.systemDesignTopic}, AI: ${this.curriculum.aiTopic}.
    
    Structure the response in Markdown:
    
    # Day ${this.curriculum.day} | ${this.curriculum.dsaTopic} & ${this.curriculum.systemDesignTopic}

    🧠 **DSA**
    - **Pattern**: [Explain the pattern]
    - **Mental Model**: [How to think about it]
    - **Common Mistake**: [What leads to failure]
    - **Interview Insight**: [Staff-level nuance]

    🏗 **System Design**
    - **Concept**: [Explain ${this.curriculum.systemDesignTopic}]
    - **Tradeoff**: [Pros vs Cons]
    - **Interview Question**: [Sample question with brief hint]

    🤖 **AI**
    - **Concept**: [Explain ${this.curriculum.aiTopic}]
    - **Real-world Example**: [How it's used today]

    🎯 **Action Item**
    - **DSA**: [One specific problem to solve]
    - **System Design**: [One thought exercise]
    
    Ensure the content is advanced, suitable for someone with 10 years of experience.
    `;
  }

  buildSaturdayPrompt() {
    return `
    Generate a Saturday Weekly Revision for Day ${this.curriculum.day}.
    Focus on consolidating the topics from the past week.
    
    Structure:
    - Weekly revision
    - Pattern map
    - Mistake review
    - Tradeoff summary
    - AI concept connection
    `;
  }

  buildSundayPrompt() {
    return `
    Generate a Sunday Deep Dive for Day ${this.curriculum.day}.
    Topic: ${this.curriculum.dsaTopic || this.curriculum.systemDesignTopic || this.curriculum.aiTopic}.
    Provide an exhaustive deep dive (30-40 mins reading time).
    `;
  }
}

module.exports = PromptBuilder;
