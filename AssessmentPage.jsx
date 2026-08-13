import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import BackArrow from "../components/BackArrow.jsx";
import GlassCard from "../components/GlassCard.jsx";

const traits = [
  "analyticalThinking",
  "creativity",
  "leadership",
  "communication",
  "empathy",
  "technologyInterest",
  "entrepreneurship",
  "sportsOrientation",
  "artisticInterest",
  "scientificCuriosity",
  "businessOrientation",
  "learningStyle",
  "problemSolving",
  "teamwork",
  "independence",
  "careerMotivation",
];

const flowLabels = {
  career: "Career Discovery",
  passion: "Passion Discovery",
  confused: "I'm Confused",
};

const profileFallback = {
  name: "Nexora Explorer",
  careerInterests: ["AI Engineer", "Data Scientist"],
  interests: ["AI", "Design"],
};

const banks = {
  career: [
    q("Which work setting would help you do your best?", true, [
      o("A quiet space for deep thinking", "independence", "analyticalThinking", "learningStyle"),
      o("A lively team environment", "teamwork", "communication", "socialOrientation"),
      o("A place where people need direct support", "empathy", "communication", "careerMotivation"),
      o("A fast-changing workplace with new challenges", "riskTaking", "problemSolving", "learningStyle"),
      o("A structured organization with clear responsibilities", "careerMotivation", "analyticalThinking", "teamwork"),
    ]),
    q("When a group needs direction, what do you usually do?", false, [
      o("Step forward and organize the plan", "leadership", "communication", "careerMotivation"),
      o("Suggest ideas but let someone else lead", "creativity", "teamwork", "communication"),
      o("Focus on completing my assigned part well", "independence", "careerMotivation", "analyticalThinking"),
      o("Help everyone feel included", "empathy", "teamwork", "communication"),
      o("Wait, observe, and act when needed", "analyticalThinking", "learningStyle", "independence"),
    ]),
    q("How do you prefer to make important decisions?", false, [
      o("Compare facts, risks, and long-term outcomes", "analyticalThinking", "problemSolving", "careerMotivation"),
      o("Discuss with trusted people first", "communication", "teamwork", "empathy"),
      o("Try a small test before deciding", "learningStyle", "riskTaking", "problemSolving"),
      o("Choose the option that feels meaningful", "empathy", "careerMotivation", "creativity"),
      o("Move quickly when an opportunity appears", "entrepreneurship", "riskTaking", "leadership"),
    ]),
    q("What kinds of work tasks would you like to do often?", true, [
      o("Analyze information and find patterns", "analyticalThinking", "problemSolving", "scientificCuriosity"),
      o("Guide people, meetings, or decisions", "leadership", "communication", "teamwork"),
      o("Create plans, experiences, or new ideas", "creativity", "businessOrientation", "communication"),
      o("Support people through practical help", "empathy", "communication", "careerMotivation"),
      o("Build, improve, or fix useful systems", "problemSolving", "learningStyle", "analyticalThinking"),
    ]),
    q("What would make a career feel worth pursuing?", false, [
      o("It gives stable growth and security", "careerMotivation", "analyticalThinking", "businessOrientation"),
      o("It lets me make a positive difference", "empathy", "socialOrientation", "careerMotivation"),
      o("It gives me freedom and ownership", "independence", "entrepreneurship", "riskTaking"),
      o("It challenges me to keep improving", "learningStyle", "problemSolving", "careerMotivation"),
      o("It lets me create original work", "creativity", "artisticInterest", "independence"),
    ]),
    q("How do you usually approach a difficult workplace problem?", false, [
      o("Break it into smaller causes", "analyticalThinking", "problemSolving", "learningStyle"),
      o("Ask others for perspectives", "communication", "teamwork", "empathy"),
      o("Brainstorm several possible solutions", "creativity", "problemSolving", "innovation"),
      o("Take action and adjust as I learn", "riskTaking", "learningStyle", "entrepreneurship"),
      o("Create a clear step-by-step plan", "leadership", "careerMotivation", "analyticalThinking"),
    ]),
    q("Which professional values matter most to you?", true, [
      o("Security and reliability", "careerMotivation", "analyticalThinking", "businessOrientation"),
      o("Respect and recognition", "leadership", "communication", "careerMotivation"),
      o("Freedom to choose how I work", "independence", "creativity", "entrepreneurship"),
      o("Helping people or society", "empathy", "socialOrientation", "communication"),
      o("Continuous learning and growth", "learningStyle", "problemSolving", "scientificCuriosity"),
    ]),
    q("What role in a project feels most natural?", false, [
      o("Planner who defines the path", "leadership", "analyticalThinking", "careerMotivation"),
      o("Connector who keeps people aligned", "communication", "teamwork", "empathy"),
      o("Specialist who handles complex details", "independence", "problemSolving", "analyticalThinking"),
      o("Creator who brings fresh ideas", "creativity", "artisticInterest", "communication"),
      o("Starter who turns ideas into action", "entrepreneurship", "riskTaking", "leadership"),
    ]),
    q("How much uncertainty can you handle in a future career?", false, [
      o("I prefer predictable paths", "careerMotivation", "analyticalThinking", "learningStyle"),
      o("Some uncertainty is fine with preparation", "problemSolving", "learningStyle", "careerMotivation"),
      o("I enjoy uncertainty if it brings opportunity", "riskTaking", "entrepreneurship", "leadership"),
      o("I can handle it with a supportive team", "teamwork", "communication", "empathy"),
      o("I accept it when the work feels meaningful", "empathy", "careerMotivation", "independence"),
    ]),
    q("How would you like to communicate at work?", true, [
      o("Presenting ideas to groups", "communication", "leadership", "careerMotivation"),
      o("Writing clear explanations or plans", "communication", "analyticalThinking", "learningStyle"),
      o("Listening and advising one-on-one", "empathy", "communication", "socialOrientation"),
      o("Discussing strategy with a team", "teamwork", "businessOrientation", "leadership"),
      o("Working quietly and sharing results", "independence", "analyticalThinking", "problemSolving"),
    ]),
    q("What kind of responsibility would you enjoy?", false, [
      o("Making final decisions", "leadership", "riskTaking", "careerMotivation"),
      o("Managing quality and accuracy", "analyticalThinking", "problemSolving", "careerMotivation"),
      o("Caring for people's needs", "empathy", "communication", "teamwork"),
      o("Finding new opportunities", "entrepreneurship", "businessOrientation", "riskTaking"),
      o("Designing better ways of doing things", "creativity", "problemSolving", "learningStyle"),
    ]),
    q("Which learning style would help you grow professionally?", false, [
      o("Learning through real projects", "learningStyle", "problemSolving", "independence"),
      o("Learning from mentors and feedback", "communication", "teamwork", "careerMotivation"),
      o("Learning through research and reading", "analyticalThinking", "scientificCuriosity", "learningStyle"),
      o("Learning by experimenting", "riskTaking", "creativity", "problemSolving"),
      o("Learning through structured training", "careerMotivation", "analyticalThinking", "learningStyle"),
    ]),
    q("What kind of impact would you like your work to have?", true, [
      o("Make people's lives easier", "empathy", "problemSolving", "communication"),
      o("Improve organizations or businesses", "businessOrientation", "leadership", "analyticalThinking"),
      o("Create things people remember", "creativity", "artisticInterest", "communication"),
      o("Solve important practical problems", "problemSolving", "careerMotivation", "analyticalThinking"),
      o("Help communities or public causes", "empathy", "socialOrientation", "leadership"),
    ]),
    q("When deadlines are tight, how do you respond?", false, [
      o("Prioritize and make a plan", "leadership", "analyticalThinking", "careerMotivation"),
      o("Stay calm and focus deeply", "independence", "problemSolving", "learningStyle"),
      o("Coordinate with others quickly", "communication", "teamwork", "leadership"),
      o("Look for a creative shortcut", "creativity", "problemSolving", "riskTaking"),
      o("Work with discipline until it is done", "careerMotivation", "sportsOrientation", "problemSolving"),
    ]),
    q("Which career path structure sounds best?", false, [
      o("A clear ladder with steady promotions", "careerMotivation", "businessOrientation", "analyticalThinking"),
      o("A flexible path with many options", "independence", "learningStyle", "creativity"),
      o("A mission-driven path with service", "empathy", "socialOrientation", "communication"),
      o("A competitive path with high rewards", "riskTaking", "entrepreneurship", "leadership"),
      o("A specialist path where expertise matters", "analyticalThinking", "problemSolving", "scientificCuriosity"),
    ]),
    q("What type of people would you like to work with?", true, [
      o("Curious and thoughtful people", "learningStyle", "analyticalThinking", "scientificCuriosity"),
      o("Energetic and ambitious people", "leadership", "entrepreneurship", "careerMotivation"),
      o("Helpful and kind people", "empathy", "teamwork", "communication"),
      o("Creative and expressive people", "creativity", "artisticInterest", "communication"),
      o("Practical and disciplined people", "problemSolving", "careerMotivation", "teamwork"),
    ]),
    q("What would make you feel successful in your work?", false, [
      o("Being trusted for good judgment", "analyticalThinking", "leadership", "careerMotivation"),
      o("Seeing people benefit from my work", "empathy", "communication", "socialOrientation"),
      o("Creating something valuable from scratch", "entrepreneurship", "creativity", "riskTaking"),
      o("Becoming highly skilled in my field", "learningStyle", "independence", "problemSolving"),
      o("Earning freedom, stability, and respect", "businessOrientation", "careerMotivation", "leadership"),
    ]),
    q("Which professional challenge would you choose first?", false, [
      o("Improve a struggling team process", "leadership", "teamwork", "communication"),
      o("Understand why a plan is failing", "analyticalThinking", "problemSolving", "learningStyle"),
      o("Design a new experience for people", "creativity", "empathy", "communication"),
      o("Launch a small initiative with limited resources", "entrepreneurship", "riskTaking", "businessOrientation"),
      o("Support someone through a difficult situation", "empathy", "communication", "careerMotivation"),
    ]),
    q("What balance do you want in your future work?", true, [
      o("Independence with personal responsibility", "independence", "careerMotivation", "learningStyle"),
      o("Teamwork with shared goals", "teamwork", "communication", "empathy"),
      o("Leadership with visible outcomes", "leadership", "businessOrientation", "careerMotivation"),
      o("Creativity with practical results", "creativity", "problemSolving", "entrepreneurship"),
      o("Stability with continuous improvement", "analyticalThinking", "learningStyle", "careerMotivation"),
    ]),
    q("Which statement best describes your career aspiration?", false, [
      o("I want work that fits my strengths and values", "careerMotivation", "learningStyle", "independence"),
      o("I want to lead meaningful change", "leadership", "empathy", "communication"),
      o("I want to become a respected expert", "analyticalThinking", "problemSolving", "scientificCuriosity"),
      o("I want to create opportunities for myself", "entrepreneurship", "riskTaking", "businessOrientation"),
      o("I want to do work that feels human and useful", "empathy", "communication", "careerMotivation"),
    ]),
  ],
  passion: [
    q("Which activities naturally pull your attention?", true, [
      o("Drawing, crafting, or making visuals", "artisticInterest", "creativity", "independence"),
      o("Music, singing, rhythm, or sound", "artisticInterest", "creativity", "communication"),
      o("Sports, movement, or physical challenges", "sportsOrientation", "careerMotivation", "teamwork"),
      o("Reading, exploring ideas, or learning facts", "learningStyle", "scientificCuriosity", "analyticalThinking"),
      o("Helping people, animals, or communities", "empathy", "communication", "socialOrientation"),
      o("Organizing events, games, or group activities", "leadership", "teamwork", "communication"),
    ]),
    q("On a completely free day, what would you choose first?", true, [
      o("Practice a hobby I enjoy", "learningStyle", "careerMotivation", "independence"),
      o("Spend time outdoors or playing", "sportsOrientation", "riskTaking", "teamwork"),
      o("Create something with my hands or imagination", "creativity", "artisticInterest", "problemSolving"),
      o("Watch, read, or listen to something fascinating", "learningStyle", "scientificCuriosity", "independence"),
      o("Meet friends or share stories", "communication", "socialOrientation", "empathy"),
    ]),
    q("What kind of activity makes time pass quickly?", false, [
      o("Making art, music, videos, or stories", "creativity", "artisticInterest", "communication"),
      o("Playing, training, dancing, or moving", "sportsOrientation", "careerMotivation", "riskTaking"),
      o("Solving puzzles or figuring things out", "problemSolving", "analyticalThinking", "learningStyle"),
      o("Talking with people about their experiences", "empathy", "communication", "socialOrientation"),
      o("Planning something fun or meaningful", "leadership", "teamwork", "creativity"),
    ]),
    q("What do you keep doing even when nobody rewards you?", false, [
      o("Practicing a skill until it feels better", "learningStyle", "careerMotivation", "independence"),
      o("Creating or improving small things", "creativity", "artisticInterest", "problemSolving"),
      o("Moving, competing, or staying active", "sportsOrientation", "riskTaking", "careerMotivation"),
      o("Helping or encouraging someone", "empathy", "communication", "teamwork"),
      o("Exploring questions that make me curious", "scientificCuriosity", "analyticalThinking", "learningStyle"),
    ]),
    q("Which interests would you like more space for in life?", true, [
      o("Creative expression", "artisticInterest", "creativity", "communication"),
      o("Fitness, sports, or adventure", "sportsOrientation", "riskTaking", "teamwork"),
      o("Books, ideas, and discovery", "learningStyle", "scientificCuriosity", "analyticalThinking"),
      o("People, kindness, and community", "empathy", "socialOrientation", "communication"),
      o("Making, repairing, or improving things", "problemSolving", "creativity", "independence"),
    ]),
    q("What topics do you explore just because you are curious?", false, [
      o("Nature, space, animals, or the human body", "scientificCuriosity", "learningStyle", "analyticalThinking"),
      o("Stories, films, characters, or culture", "creativity", "artisticInterest", "communication"),
      o("Sports, performance, or wellness", "sportsOrientation", "careerMotivation", "scientificCuriosity"),
      o("People's feelings and relationships", "empathy", "communication", "socialOrientation"),
      o("How objects, systems, or games work", "problemSolving", "analyticalThinking", "learningStyle"),
    ]),
    q("Which kind of self-expression feels closest to you?", true, [
      o("Visual expression through images or design", "artisticInterest", "creativity", "independence"),
      o("Movement through dance, sport, or performance", "sportsOrientation", "artisticInterest", "communication"),
      o("Words through stories, speaking, or journaling", "communication", "creativity", "empathy"),
      o("Care through helping and listening", "empathy", "teamwork", "socialOrientation"),
      o("Ideas through plans, experiments, or questions", "analyticalThinking", "learningStyle", "problemSolving"),
    ]),
    q("What kind of challenge feels fun rather than tiring?", false, [
      o("Learning a difficult song, routine, or technique", "learningStyle", "artisticInterest", "careerMotivation"),
      o("Training for a personal best", "sportsOrientation", "careerMotivation", "riskTaking"),
      o("Making something look or feel better", "creativity", "artisticInterest", "problemSolving"),
      o("Understanding a confusing idea", "analyticalThinking", "scientificCuriosity", "learningStyle"),
      o("Bringing people together", "communication", "teamwork", "leadership"),
    ]),
    q("Which causes do you care about naturally?", true, [
      o("Mental well-being and kindness", "empathy", "communication", "socialOrientation"),
      o("Nature, animals, and the planet", "empathy", "scientificCuriosity", "careerMotivation"),
      o("Fairness and helping people be heard", "leadership", "communication", "empathy"),
      o("Healthy lifestyles and confidence", "sportsOrientation", "empathy", "careerMotivation"),
      o("Creativity and culture being valued", "artisticInterest", "creativity", "communication"),
    ]),
    q("What do you enjoy sharing with others?", false, [
      o("Stories, jokes, or performances", "communication", "artisticInterest", "creativity"),
      o("Advice, comfort, or encouragement", "empathy", "communication", "socialOrientation"),
      o("Interesting facts or discoveries", "scientificCuriosity", "learningStyle", "analyticalThinking"),
      o("Games, activities, or challenges", "sportsOrientation", "teamwork", "leadership"),
      o("Things I made or improved", "creativity", "problemSolving", "independence"),
    ]),
    q("What kind of environment makes your interests come alive?", false, [
      o("A calm space where I can focus", "independence", "learningStyle", "analyticalThinking"),
      o("A playful space with friends", "teamwork", "communication", "sportsOrientation"),
      o("A creative space with materials and inspiration", "creativity", "artisticInterest", "independence"),
      o("An outdoor or active space", "sportsOrientation", "riskTaking", "careerMotivation"),
      o("A caring space where people support each other", "empathy", "socialOrientation", "communication"),
    ]),
    q("How do your favorite interests usually begin?", false, [
      o("I see something beautiful or expressive", "artisticInterest", "creativity", "communication"),
      o("I notice a question I want answered", "scientificCuriosity", "analyticalThinking", "learningStyle"),
      o("Someone invites me to join", "teamwork", "communication", "socialOrientation"),
      o("I feel energy in my body", "sportsOrientation", "careerMotivation", "riskTaking"),
      o("I imagine a better way to do something", "creativity", "problemSolving", "entrepreneurship"),
    ]),
    q("Which hobbies would you gladly practice every week?", true, [
      o("Art, craft, photography, or design", "artisticInterest", "creativity", "independence"),
      o("Music, dance, drama, or performance", "artisticInterest", "communication", "sportsOrientation"),
      o("Sports, fitness, yoga, or outdoor play", "sportsOrientation", "careerMotivation", "teamwork"),
      o("Reading, writing, or learning topics", "learningStyle", "scientificCuriosity", "analyticalThinking"),
      o("Volunteering, mentoring, or helping", "empathy", "communication", "socialOrientation"),
      o("Building collections, games, or small projects", "problemSolving", "creativity", "independence"),
    ]),
    q("What kind of feedback would make you happiest?", false, [
      o("Your work feels original", "creativity", "artisticInterest", "careerMotivation"),
      o("You made people feel better", "empathy", "communication", "socialOrientation"),
      o("Your effort and discipline show", "sportsOrientation", "careerMotivation", "learningStyle"),
      o("You explained something clearly", "communication", "learningStyle", "analyticalThinking"),
      o("You noticed details others missed", "analyticalThinking", "problemSolving", "scientificCuriosity"),
    ]),
    q("What do you usually save, collect, or return to?", false, [
      o("Songs, performances, or creative references", "artisticInterest", "creativity", "communication"),
      o("Facts, documentaries, or interesting articles", "scientificCuriosity", "learningStyle", "analyticalThinking"),
      o("Workout ideas, games, or sports moments", "sportsOrientation", "riskTaking", "careerMotivation"),
      o("Quotes, stories, or emotional posts", "empathy", "communication", "socialOrientation"),
      o("Ideas for things to make or organize", "creativity", "leadership", "problemSolving"),
    ]),
    q("Which activity would you do even if you were not being graded?", true, [
      o("Practice a performance or physical skill", "sportsOrientation", "artisticInterest", "careerMotivation"),
      o("Make something creative", "creativity", "artisticInterest", "independence"),
      o("Explore a topic deeply", "learningStyle", "scientificCuriosity", "analyticalThinking"),
      o("Help someone understand or feel better", "empathy", "communication", "teamwork"),
      o("Plan an event, club, or challenge", "leadership", "teamwork", "communication"),
    ]),
    q("What makes an activity feel meaningful to you?", false, [
      o("It lets me express who I am", "artisticInterest", "creativity", "independence"),
      o("It helps someone or something I care about", "empathy", "socialOrientation", "communication"),
      o("It pushes me to improve", "careerMotivation", "learningStyle", "sportsOrientation"),
      o("It teaches me something surprising", "scientificCuriosity", "analyticalThinking", "learningStyle"),
      o("It connects me with others", "teamwork", "communication", "empathy"),
    ]),
    q("Which kind of free-time project sounds most exciting?", false, [
      o("Creating a small art, music, or story collection", "creativity", "artisticInterest", "communication"),
      o("Starting a personal fitness or skill challenge", "sportsOrientation", "careerMotivation", "riskTaking"),
      o("Learning about a mystery or big question", "scientificCuriosity", "analyticalThinking", "learningStyle"),
      o("Organizing something fun for others", "leadership", "teamwork", "communication"),
      o("Helping with a cause I care about", "empathy", "socialOrientation", "careerMotivation"),
    ]),
    q("What would you like your interests to give you?", true, [
      o("Joy and relaxation", "learningStyle", "independence", "empathy"),
      o("A way to express myself", "artisticInterest", "creativity", "communication"),
      o("Energy and confidence", "sportsOrientation", "careerMotivation", "riskTaking"),
      o("Connection with people", "teamwork", "communication", "socialOrientation"),
      o("Curiosity and wonder", "scientificCuriosity", "analyticalThinking", "learningStyle"),
    ]),
    q("Which statement feels most true about your passions?", false, [
      o("I enjoy activities where I can create freely", "creativity", "artisticInterest", "independence"),
      o("I enjoy activities where I can move and feel alive", "sportsOrientation", "riskTaking", "careerMotivation"),
      o("I enjoy activities where I can understand something deeply", "analyticalThinking", "scientificCuriosity", "learningStyle"),
      o("I enjoy activities where I can connect with people", "communication", "empathy", "teamwork"),
      o("I enjoy activities where I can make something useful or fun", "problemSolving", "creativity", "leadership"),
    ]),
  ],
  confused: [
    q("What feels true about you right now?", true, [
      o("I like many things and cannot choose", "curiosity", "creativity", "learningStyle"),
      o("I know my strengths but not careers", "analyticalThinking", "careerMotivation", "independence"),
      o("I need confidence and direction", "learningStyle", "empathy", "careerMotivation"),
      o("I want to discover hidden talents", "creativity", "scientificCuriosity", "problemSolving"),
      o("I compare myself with others", "socialOrientation", "communication", "empathy"),
    ]),
    q("Which task feels easiest for you?", false, [
      o("Understanding patterns", "analyticalThinking", "problemSolving", "scientificCuriosity"),
      o("Making people comfortable", "empathy", "communication", "teamwork"),
      o("Generating ideas", "creativity", "innovation", "artisticInterest"),
      o("Learning alone deeply", "independence", "learningStyle", "technologyInterest"),
      o("Taking charge when things are unclear", "leadership", "careerMotivation", "businessOrientation"),
    ]),
    q("What drains your energy most?", false, [
      o("Too much theory without action", "sportsOrientation", "problemSolving", "riskTaking"),
      o("Too much group pressure", "independence", "learningStyle", "analyticalThinking"),
      o("No space for creativity", "creativity", "artisticInterest", "innovation"),
      o("Unclear goals", "careerMotivation", "leadership", "problemSolving"),
      o("Work that does not help anyone", "empathy", "socialOrientation", "communication"),
    ]),
    q("How do you usually make decisions?", false, [
      o("Analyze pros and cons", "analyticalThinking", "problemSolving", "independence"),
      o("Ask people I trust", "communication", "teamwork", "empathy"),
      o("Try a small experiment", "innovation", "riskTaking", "learningStyle"),
      o("Follow what excites me", "creativity", "careerMotivation", "artisticInterest"),
      o("Wait until I feel sure", "learningStyle", "independence", "analyticalThinking"),
    ]),
    q("What should Nexora discover first?", true, [
      o("My strengths", "analyticalThinking", "careerMotivation", "problemSolving"),
      o("My passions", "creativity", "artisticInterest", "sportsOrientation"),
      o("My best career direction", "careerMotivation", "businessOrientation", "technologyInterest"),
      o("My learning style", "learningStyle", "independence", "communication"),
      o("My hidden talent", "innovation", "scientificCuriosity", "creativity"),
    ]),
  ],
};

const sharedQuestions = [
  q("When working with others, what roles fit you?", true, [
    o("Leader", "leadership", "communication", "careerMotivation"),
    o("Idea generator", "creativity", "innovation", "teamwork"),
    o("Technical problem solver", "technologyInterest", "problemSolving", "analyticalThinking"),
    o("Coordinator", "communication", "teamwork", "leadership"),
    o("Supportive listener", "empathy", "teamwork", "socialOrientation"),
    o("Independent specialist", "independence", "learningStyle", "analyticalThinking"),
  ]),
  q("How do you prefer to learn something difficult?", false, [
    o("Practice with examples", "learningStyle", "problemSolving", "independence"),
    o("Read deeply and understand theory", "analyticalThinking", "learningStyle", "scientificCuriosity"),
    o("Discuss with someone", "communication", "teamwork", "socialOrientation"),
    o("Experiment immediately", "innovation", "riskTaking", "problemSolving"),
    o("Use visuals, stories, or music", "creativity", "artisticInterest", "learningStyle"),
  ]),
  q("What achievement would make you happiest?", false, [
    o("Inventing something useful", "innovation", "technologyInterest", "careerMotivation"),
    o("Winning a championship", "sportsOrientation", "riskTaking", "careerMotivation"),
    o("Building a successful company", "entrepreneurship", "businessOrientation", "leadership"),
    o("Helping thousands of people", "empathy", "socialOrientation", "careerMotivation"),
    o("Creating a famous piece of art", "artisticInterest", "creativity", "communication"),
    o("Discovering something new", "scientificCuriosity", "analyticalThinking", "independence"),
  ]),
  q("Which topics attract you most?", true, [
    o("Artificial Intelligence", "technologyInterest", "innovation", "analyticalThinking"),
    o("Medicine", "scientificCuriosity", "empathy", "analyticalThinking"),
    o("Business", "businessOrientation", "entrepreneurship", "leadership"),
    o("Space exploration", "scientificCuriosity", "technologyInterest", "innovation"),
    o("Sports science", "sportsOrientation", "scientificCuriosity", "problemSolving"),
    o("Creative arts", "artisticInterest", "creativity", "communication"),
  ]),
  q("What kind of challenge feels satisfying?", false, [
    o("Finding the most accurate answer", "analyticalThinking", "problemSolving", "scientificCuriosity"),
    o("Creating something original", "creativity", "artisticInterest", "innovation"),
    o("Persuading people toward an idea", "communication", "leadership", "businessOrientation"),
    o("Competing under pressure", "sportsOrientation", "riskTaking", "careerMotivation"),
    o("Improving someone's life", "empathy", "socialOrientation", "careerMotivation"),
  ]),
  q("Which future work style sounds best?", false, [
    o("Deep focused problem solving", "independence", "analyticalThinking", "problemSolving"),
    o("Collaborating with many people", "teamwork", "communication", "socialOrientation"),
    o("Leading teams and decisions", "leadership", "businessOrientation", "careerMotivation"),
    o("Hands-on active work", "sportsOrientation", "problemSolving", "riskTaking"),
    o("Flexible creative projects", "creativity", "artisticInterest", "independence"),
    o("Research and discovery", "scientificCuriosity", "learningStyle", "analyticalThinking"),
  ]),
  q("What feedback would make you proud?", false, [
    o("You think clearly", "analyticalThinking", "problemSolving", "learningStyle"),
    o("You inspire people", "leadership", "communication", "socialOrientation"),
    o("You create beautiful things", "artisticInterest", "creativity", "careerMotivation"),
    o("You understand people well", "empathy", "teamwork", "communication"),
    o("You build useful systems", "technologyInterest", "innovation", "problemSolving"),
    o("You spot opportunities", "businessOrientation", "entrepreneurship", "riskTaking"),
  ]),
  q("What should your future include?", true, [
    o("Strong income and stability", "businessOrientation", "careerMotivation", "analyticalThinking"),
    o("Creative freedom", "creativity", "artisticInterest", "independence"),
    o("Positive impact", "empathy", "socialOrientation", "communication"),
    o("Advanced technology", "technologyInterest", "problemSolving", "innovation"),
    o("Movement and energy", "sportsOrientation", "riskTaking", "teamwork"),
    o("Leadership and ownership", "leadership", "entrepreneurship", "careerMotivation"),
  ]),
  q("Which sentence sounds most like you?", false, [
    o("I want to understand how things work.", "analyticalThinking", "scientificCuriosity", "learningStyle"),
    o("I want to make things people remember.", "creativity", "artisticInterest", "communication"),
    o("I want to solve problems others avoid.", "problemSolving", "technologyInterest", "careerMotivation"),
    o("I want to guide people well.", "leadership", "empathy", "communication"),
    o("I want to create my own path.", "entrepreneurship", "independence", "riskTaking"),
  ]),
  q("What would you like Nexora recommendations to prioritize?", true, [
    o("Careers with future demand", "careerMotivation", "technologyInterest", "businessOrientation"),
    o("Careers matching my personality", "independence", "learningStyle", "empathy"),
    o("Passions I can grow long-term", "creativity", "artisticInterest", "careerMotivation"),
    o("Skills I can start learning now", "learningStyle", "problemSolving", "technologyInterest"),
    o("Paths that help people", "empathy", "communication", "socialOrientation"),
  ]),
  q("How comfortable are you with risk?", false, [
    o("Very comfortable if the idea is exciting", "riskTaking", "entrepreneurship", "innovation"),
    o("Comfortable after research", "analyticalThinking", "problemSolving", "careerMotivation"),
    o("Comfortable with a team", "teamwork", "communication", "socialOrientation"),
    o("I prefer steady growth", "independence", "learningStyle", "analyticalThinking"),
    o("I take risks in performance or competition", "sportsOrientation", "artisticInterest", "riskTaking"),
  ]),
  q("What do people usually come to you for?", true, [
    o("Ideas", "creativity", "innovation", "communication"),
    o("Advice", "empathy", "communication", "socialOrientation"),
    o("Planning", "leadership", "problemSolving", "careerMotivation"),
    o("Technical help", "technologyInterest", "analyticalThinking", "problemSolving"),
    o("Motivation", "leadership", "communication", "teamwork"),
    o("Creative help", "artisticInterest", "creativity", "communication"),
  ]),
  q("Which project would you start first?", false, [
    o("An app or website", "technologyInterest", "problemSolving", "entrepreneurship"),
    o("A social impact campaign", "empathy", "communication", "leadership"),
    o("A short film, song, or artwork", "artisticInterest", "creativity", "communication"),
    o("A fitness or sports challenge", "sportsOrientation", "careerMotivation", "teamwork"),
    o("A small business idea", "businessOrientation", "entrepreneurship", "riskTaking"),
  ]),
  q("What feels most important in choosing a path?", false, [
    o("Meaning", "empathy", "careerMotivation", "socialOrientation"),
    o("Growth", "learningStyle", "careerMotivation", "problemSolving"),
    o("Freedom", "independence", "creativity", "entrepreneurship"),
    o("Security", "analyticalThinking", "businessOrientation", "careerMotivation"),
    o("Recognition", "leadership", "communication", "artisticInterest"),
  ]),
];

function q(text, multi, options) {
  return { text, multi, options };
}

function o(label, ...weights) {
  return { label, weights };
}

function loadJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") || fallback;
  } catch {
    return fallback;
  }
}

function createQuestions(flow, profile) {
  const modeQuestions = banks[flow] || banks.confused;
  const pool = flow === "career" || flow === "passion" ? modeQuestions : [...modeQuestions, ...sharedQuestions];
  return pool.slice(0, 20).map((question, index) => ({
    ...question,
    id: `${flow}-${index + 1}`,
    context: question.multi
      ? "Select all that feel true. Nexora will weigh the full pattern."
      : "Choose the option that feels closest right now.",
  }));
}

function selectedList(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function calculateLocalAnalysis(questions, answers) {
  const totals = Object.fromEntries(traits.map((trait) => [trait, 12]));
  let selections = 0;

  questions.forEach((question, index) => {
    selectedList(answers[index]).forEach((label) => {
      selections += 1;
      const option = question.options.find((item) => item.label === label);
      option?.weights.forEach((trait, traitIndex) => {
        totals[trait] = (totals[trait] || 12) + 9 - traitIndex * 2;
      });
    });
  });

  const denominator = Math.max(1, selections);
  const scores = Object.fromEntries(
    Object.entries(totals).map(([trait, value]) => [
      trait,
      Math.min(9.8, Math.max(3.2, Number((value / denominator + 3.8).toFixed(1)))),
    ])
  );
  const strongest = Object.entries(scores).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([trait]) => trait);
  const hiddenStrengths = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .slice(4, 8)
    .filter(([, score]) => score >= 6.2)
    .map(([trait]) => trait);

  return {
    scores,
    strongest,
    hiddenStrengths,
    learningStyle: scores.independence > scores.teamwork ? "Self-paced learning with focused practice" : "Collaborative learning through discussion and feedback",
    workStyle: scores.leadership >= 7.4 ? "Energized by ownership, decisions, and visible outcomes" : "Best with meaningful goals, space to think, and supportive collaboration",
    personalityType: scores.creativity > scores.analyticalThinking ? "Creative Pattern Explorer" : "Analytical Future Builder",
    passionTendencies: scores.artisticInterest > 7 ? "Creative expression and original production" : scores.sportsOrientation > 7 ? "Active, performance-oriented passions" : "Skill-building, problem-solving, and exploratory interests",
    careerTendencies: scores.technologyInterest > 7.5 ? "Technology, AI, engineering, and innovation domains" : scores.businessOrientation > 7 ? "Business, entrepreneurship, and leadership domains" : "Interdisciplinary paths combining strengths and meaning",
    summary: `Nexora found strongest signals in ${strongest.join(", ")}. The pattern suggests a future path should combine motivation, natural strengths, and environments where the user can keep growing.`,
  };
}

export default function AssessmentPage() {
  const { flow = "career" } = useParams();
  const navigate = useNavigate();
  const profile = useMemo(() => ({ ...profileFallback, ...loadJson("nexora-profile", {}) }), []);
  const questions = useMemo(() => createQuestions(flow, profile), [flow, profile]);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const currentQuestion = questions[currentIndex];
  const progress = Math.round((currentIndex / questions.length) * 100);
  const selectedAnswer = answers[currentIndex];

  function startAssessment() {
    setCurrentIndex(0);
    setAnswers({});
    setIsAnalyzing(false);
    localStorage.removeItem(`nexora-assessment-${flow}`);
    localStorage.removeItem(`nexora-assessment-payload-${flow}`);
    localStorage.removeItem(`nexora-future-profile-${flow}`);
    localStorage.removeItem("nexora-latest-future-profile");
    setHasStarted(true);
  }

  function chooseAnswer(label) {
    const existing = selectedList(answers[currentIndex]);
    const nextValue = currentQuestion.multi
      ? existing.includes(label)
        ? existing.filter((item) => item !== label)
        : [...existing, label]
      : label;
    const nextAnswers = { ...answers, [currentIndex]: nextValue };
    setAnswers(nextAnswers);
  }

  function goToQuestion(nextIndex) {
    const safeIndex = Math.max(0, Math.min(questions.length - 1, nextIndex));
    setCurrentIndex(safeIndex);
  }

  function finishAssessment() {
    setIsAnalyzing(true);
    const payload = {
      flow,
      profile,
      questions: questions.map((question, index) => ({
        question: question.text,
        answer: selectedList(answers[index]).length ? selectedList(answers[index]) : ["Skipped"],
      })),
      completed_at: new Date().toISOString(),
    };
    localStorage.setItem(`nexora-assessment-payload-${flow}`, JSON.stringify(payload));
    window.setTimeout(() => navigate(`/future-profile/${flow}`), 180);
  }

  if (!hasStarted) {
    return (
      <section className="screen assessment-screen">
        <BackArrow />
        <div className="assessment-orbit" aria-hidden="true" />
        <GlassCard className="assessment-card assessment-intro">
          <p className="kicker">{flowLabels[flow]} Assessment</p>
          <h1>Let's Discover Your Future</h1>
          <p>
            Nexora will analyze your interests, personality, strengths, preferences, and goals to
            create a personalized exploration journey.
          </p>
          <div className="intro-feature-grid">
            <article><strong>3-5 minutes</strong><span>Estimated time</span></article>
            <article><strong>{questions.length} questions</strong><span>Approximately 20-30</span></article>
            <article><strong>AI-powered</strong><span>Pattern analysis</span></article>
            <article><strong>Personalized</strong><span>Recommendations</span></article>
            <article><strong>Progress</strong><span>Fresh each login</span></article>
          </div>
          <div className="assessment-actions">
            <button className="submit-button" type="button" onClick={startAssessment}>Start Assessment</button>
            <Link className="nexora-button ghost" to="/home">Back to Hub</Link>
          </div>
        </GlassCard>
      </section>
    );
  }

  const selectedValues = selectedList(selectedAnswer);

  return (
    <section className="screen assessment-screen">
      <BackArrow />
      <div className="assessment-orbit" aria-hidden="true" />
      <GlassCard className="assessment-card">
        <div className="assessment-top">
          <Link className="back-link" to="/home">Back to hub</Link>
          <span>Estimated time: 3-5 minutes</span>
        </div>
        <div className="assessment-progress">
          <div>
            <strong>Question {currentIndex + 1} of {questions.length}</strong>
            <span>{progress}%</span>
          </div>
          <div className="progress-shell"><span style={{ width: `${progress}%` }} /></div>
        </div>
        <div className="question-stage" key={currentQuestion.id}>
          <p className="kicker">{flowLabels[flow]} Assessment</p>
          <h1>{currentQuestion.text}</h1>
          <p>{currentQuestion.context}</p>
          <div className="answer-grid">
            {currentQuestion.options.map((option) => (
              <button
                className={selectedValues.includes(option.label) ? "selected" : ""}
                key={option.label}
                type="button"
                onClick={() => chooseAnswer(option.label)}
              >
                {currentQuestion.multi && <b>{selectedValues.includes(option.label) ? "Selected" : "Multi-select"}</b>}
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="assessment-actions">
          <button type="button" onClick={() => goToQuestion(currentIndex - 1)} disabled={currentIndex === 0}>Previous</button>
          <button type="button" onClick={() => goToQuestion(currentIndex + 1)} disabled={currentIndex === questions.length - 1}>Skip</button>
          {currentIndex === questions.length - 1 ? (
            <button className="submit-button" type="button" onClick={finishAssessment} disabled={isAnalyzing}>
              {isAnalyzing ? "Analyzing..." : "Analyze My Pattern"}
            </button>
          ) : (
            <button className="submit-button" type="button" onClick={() => goToQuestion(currentIndex + 1)}>
              Next
            </button>
          )}
        </div>
      </GlassCard>
    </section>
  );
}
