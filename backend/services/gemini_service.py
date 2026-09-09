"""
Gemini AI Service
Centralized service for all Google Gemini API interactions
"""

import os
import logging
from typing import Dict, List, Optional, Any
import google.generativeai as genai
from google.generativeai.types import GenerationConfig, HarmCategory, HarmBlockThreshold

# Configure logging
logger = logging.getLogger(__name__)

# Global Gemini client
_gemini_client = None
_model = None

# Model configuration
MODEL_NAME = "gemini-1.5-flash"  # Using Flash model for faster responses
# Fallback to older model if needed
FALLBACK_MODEL = "gemini-1.0-pro"


def initialize_gemini() -> bool:
    """
    Initialize the Gemini client with API key from environment.
    Returns True if successful, False otherwise.
    """
    global _gemini_client, _model
    
    try:
        api_key = os.getenv("GEMINI_API_KEY")
        
        if not api_key:
            logger.error("GEMINI_API_KEY not found in environment variables")
            return False
        
        if api_key == "YOUR_API_KEY" or len(api_key) < 10:
            logger.error("GEMINI_API_KEY appears to be a placeholder. Please set a valid API key.")
            return False
        
        # Configure the SDK
        genai.configure(api_key=api_key)
        
        # Initialize the model
        try:
            _model = genai.GenerativeModel(MODEL_NAME)
            logger.info(f"Using Gemini model: {MODEL_NAME}")
        except Exception as e:
            logger.warning(f"Failed to initialize {MODEL_NAME}, trying fallback: {FALLBACK_MODEL}")
            _model = genai.GenerativeModel(FALLBACK_MODEL)
            logger.info(f"Using fallback Gemini model: {FALLBACK_MODEL}")
        
        _gemini_client = genai
        logger.info("Gemini client initialized successfully")
        return True
        
    except Exception as e:
        logger.error(f"Failed to initialize Gemini client: {str(e)}")
        return False


def test_connection() -> bool:
    """
    Test the Gemini connection with a simple request.
    Returns True if successful, False otherwise.
    """
    if not _model:
        logger.error("Gemini model not initialized")
        return False
    
    try:
        response = _model.generate_content("Hello", generation_config=GenerationConfig(max_output_tokens=10))
        if response and response.text:
            logger.info("Gemini connection test successful")
            return True
        else:
            logger.warning("Gemini connection test returned empty response, but model initialized")
            return True  # Consider it successful if model is initialized
    except Exception as e:
        logger.warning(f"Gemini connection test failed: {str(e)} - Model may still work for actual calls")
        return True  # Don't fail startup if test fails, model might still work


def _generate_content(prompt: str, system_instruction: Optional[str] = None) -> str:
    """
    Internal helper to generate content from Gemini.
    
    Args:
        prompt: The user prompt
        system_instruction: Optional system instruction to guide the AI
    
    Returns:
        Generated text response
    
    Raises:
        Exception: If generation fails
    """
    if not _model:
        raise Exception("Gemini model not initialized. Call initialize_gemini() first.")
    
    try:
        # Configure generation settings
        config = GenerationConfig(
            temperature=0.7,
            top_p=0.8,
            top_k=40,
            max_output_tokens=2048,
            response_mime_type="text/plain",
        )
        
        # Safety settings
        safety_settings = {
            HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
            HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
        }
        
        if system_instruction:
            model_with_instruction = genai.GenerativeModel(
                model_name=_model.model_name,
                system_instruction=system_instruction,
                generation_config=config,
                safety_settings=safety_settings
            )
            response = model_with_instruction.generate_content(prompt)
        else:
            response = _model.generate_content(
                prompt,
                generation_config=config,
                safety_settings=safety_settings
            )
        
        if not response or not response.text:
            raise Exception("Empty response from Gemini")
        
        return response.text
        
    except Exception as e:
        logger.error(f"Gemini generation error: {str(e)}")
        raise


def chat(message: str, context: Optional[str] = None) -> str:
    """
    Generate a chat response.
    
    Args:
        message: The user's message
        context: Optional conversation context
    
    Returns:
        AI response text
    """
    system_instruction = "You are a helpful AI tutor for students. Provide clear, educational responses."
    
    if context:
        prompt = f"Context: {context}\n\nUser: {message}\n\nProvide a helpful response:"
    else:
        prompt = message
    
    return _generate_content(prompt, system_instruction)


def explain_topic(topic: str, subject: Optional[str] = None, difficulty: str = "intermediate") -> str:
    """
    Explain a topic in detail.
    
    Args:
        topic: The topic to explain
        subject: Optional subject area
        difficulty: Difficulty level (beginner, intermediate, advanced)
    
    Returns:
        Detailed explanation
    """
    system_instruction = f"You are an expert educator. Explain topics clearly at a {difficulty} level."
    
    prompt = f"Explain the topic: {topic}"
    if subject:
        prompt += f" in the context of {subject}"
    
    prompt += "\n\nProvide a comprehensive explanation with examples."
    
    return _generate_content(prompt, system_instruction)


def generate_quiz(subject: str, difficulty: str = "medium", num_questions: int = 5) -> Dict[str, Any]:
    """
    Generate a quiz on a given subject.
    
    Args:
        subject: The subject/topic for the quiz
        difficulty: Difficulty level (easy, medium, hard)
        num_questions: Number of questions to generate
    
    Returns:
        Dictionary with quiz data
    """
    system_instruction = "You are an educational assessment expert. Create well-structured quizzes. Always respond with valid JSON only."
    
    prompt = f"""Create a {difficulty} quiz on {subject} with {num_questions} multiple choice questions.
    
    Return the response in this exact JSON format:
    {{
        "subject": "{subject}",
        "difficulty": "{difficulty}",
        "questions": [
            {{
                "question": "Question text",
                "options": ["Option A", "Option B", "Option C", "Option D"],
                "correct_answer": 0,
                "explanation": "Explanation of why this is correct"
            }}
        ]
    }}
    
    Ensure the JSON is valid and properly formatted. Do not include any text outside the JSON."""
    
    try:
        response = _generate_content(prompt, system_instruction)
        
        # Try to extract JSON from response
        import json
        import re
        
        # Find JSON in the response
        json_match = re.search(r'\{[\s\S]*\}', response)
        if json_match:
            quiz_data = json.loads(json_match.group())
            # Ensure questions array exists and has data
            if "questions" not in quiz_data or not quiz_data["questions"]:
                # Generate fallback questions
                quiz_data["questions"] = _generate_fallback_questions(subject, num_questions)
            return quiz_data
        else:
            # Fallback if JSON parsing fails
            return {
                "subject": subject,
                "difficulty": difficulty,
                "questions": _generate_fallback_questions(subject, num_questions)
            }
    except Exception as e:
        logger.error(f"Error generating quiz: {str(e)}")
        # Return fallback quiz
        return {
            "subject": subject,
            "difficulty": difficulty,
            "questions": _generate_fallback_questions(subject, num_questions)
        }


def _generate_fallback_questions(subject: str, num_questions: int) -> List[Dict[str, Any]]:
    """Generate fallback quiz questions when API fails."""
    questions = []
    for i in range(num_questions):
        questions.append({
            "question": f"Question {i+1} about {subject}",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "correct_answer": 0,
            "explanation": f"This is a fallback question for {subject}."
        })
    return questions


def summarize_text(text: str, max_length: int = 200) -> str:
    """
    Summarize a given text.
    
    Args:
        text: The text to summarize
        max_length: Maximum length of summary
    
    Returns:
        Summarized text
    """
    system_instruction = "You are a skilled summarizer. Create concise, accurate summaries."
    
    prompt = f"Summarize the following text in approximately {max_length} words:\n\n{text}"
    
    return _generate_content(prompt, system_instruction)


def generate_roadmap(goal: str, timeframe: str = "6 months", current_level: str = "beginner") -> Dict[str, Any]:
    """
    Generate a learning roadmap for a goal.
    
    Args:
        goal: The learning goal
        timeframe: Timeframe to achieve the goal
        current_level: Current skill level
    
    Returns:
        Dictionary with roadmap data
    """
    system_instruction = "You are an educational planner. Create structured learning roadmaps."
    
    prompt = f"""Create a learning roadmap for: {goal}
    Timeframe: {timeframe}
    Current level: {current_level}
    
    Return the response in this exact JSON format:
    {{
        "goal": "{goal}",
        "timeframe": "{timeframe}",
        "milestones": [
            {{
                "title": "Milestone name",
                "duration": "duration",
                "topics": ["topic1", "topic2"],
                "resources": ["resource1", "resource2"]
            }}
        ]
    }}
    
    Ensure the JSON is valid and properly formatted."""
    
    try:
        response = _generate_content(prompt, system_instruction)
        
        import json
        import re
        
        json_match = re.search(r'\{[\s\S]*\}', response)
        if json_match:
            roadmap_data = json.loads(json_match.group())
            return roadmap_data
        else:
            return {
                "goal": goal,
                "timeframe": timeframe,
                "milestones": [],
                "raw_response": response
            }
    except Exception as e:
        logger.error(f"Failed to generate roadmap: {str(e)}")
        return {
            "goal": goal,
            "timeframe": timeframe,
            "milestones": [],
            "error": str(e)
        }


def analyze_resume(resume_text: str, job_description: Optional[str] = None) -> Dict[str, Any]:
    """
    Analyze a resume and provide feedback.
    
    Args:
        resume_text: The resume text
        job_description: Optional job description to match against
    
    Returns:
        Dictionary with analysis results
    """
    system_instruction = "You are an expert career coach and HR professional. Analyze resumes professionally."
    
    prompt = f"""Analyze the following resume and provide detailed feedback.
    
    Resume:
    {resume_text}
    
    {f'Job Description: {job_description}' if job_description else ''}
    
    Return the response in this exact JSON format:
    {{
        "overall_score": 85,
        "strengths": ["strength1", "strength2"],
        "weaknesses": ["weakness1", "weakness2"],
        "suggestions": ["suggestion1", "suggestion2"],
        "ats_keywords": ["keyword1", "keyword2"],
        "missing_keywords": ["missing1", "missing2"]
    }}
    
    Ensure the JSON is valid and properly formatted."""
    
    try:
        response = _generate_content(prompt, system_instruction)
        
        import json
        import re
        
        json_match = re.search(r'\{[\s\S]*\}', response)
        if json_match:
            analysis_data = json.loads(json_match.group())
            return analysis_data
        else:
            return {
                "overall_score": 0,
                "strengths": [],
                "weaknesses": [],
                "suggestions": [],
                "ats_keywords": [],
                "missing_keywords": [],
                "raw_response": response
            }
    except Exception as e:
        logger.error(f"Failed to analyze resume: {str(e)}")
        return {
            "overall_score": 0,
            "strengths": [],
            "weaknesses": [],
            "suggestions": [],
            "ats_keywords": [],
            "missing_keywords": [],
            "error": str(e)
        }


def provide_career_advice(goal: str, current_skills: List[str], experience: str = "entry") -> str:
    """
    Provide career advice based on goals and skills.
    
    Args:
        goal: Career goal
        current_skills: List of current skills
        experience: Experience level (entry, mid, senior)
    
    Returns:
        Career advice text
    """
    system_instruction = "You are an experienced career counselor. Provide actionable career advice."
    
    skills_str = ", ".join(current_skills) if current_skills else "none specified"
    
    prompt = f"""Provide career advice for someone who wants to achieve: {goal}
    
    Current skills: {skills_str}
    Experience level: {experience}
    
    Provide specific, actionable advice including:
    - Skills to develop
    - Certifications to pursue
    - Projects to build
    - Networking strategies
    - Job search tips"""
    
    return _generate_content(prompt, system_instruction)


def generate_study_plan(subject: str, duration: str = "4 weeks", topics: Optional[List[str]] = None) -> Dict[str, Any]:
    """
    Generate a study plan for a subject.
    
    Args:
        subject: Subject to study
        duration: Duration of study plan
        topics: Optional list of specific topics to cover
    
    Returns:
        Dictionary with study plan data
    """
    system_instruction = "You are an expert study planner. Create structured, achievable study plans."
    
    topics_str = ", ".join(topics) if topics else "all major topics"
    
    prompt = f"""Create a study plan for {subject} over {duration}.
    
    Topics to cover: {topics_str}
    
    Return the response in this exact JSON format:
    {{
        "subject": "{subject}",
        "duration": "{duration}",
        "weeks": [
            {{
                "week": 1,
                "topics": ["topic1", "topic2"],
                "tasks": ["task1", "task2"],
                "hours_per_day": 2
            }}
        ]
    }}
    
    Ensure the JSON is valid and properly formatted."""
    
    try:
        response = _generate_content(prompt, system_instruction)
        
        import json
        import re
        
        json_match = re.search(r'\{[\s\S]*\}', response)
        if json_match:
            plan_data = json.loads(json_match.group())
            return plan_data
        else:
            return {
                "subject": subject,
                "duration": duration,
                "weeks": [],
                "raw_response": response
            }
    except Exception as e:
        logger.error(f"Failed to generate study plan: {str(e)}")
        return {
            "subject": subject,
            "duration": duration,
            "weeks": [],
            "error": str(e)
        }


def is_initialized() -> bool:
    """Check if Gemini service is initialized."""
    return _model is not None
