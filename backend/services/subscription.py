"""Subscription plans, access control, and revenue metrics."""

from datetime import date, datetime, timedelta

# Development mode: disable subscription gating
DEV_MODE = True

PLANS = {
    "free": {
        "id": "free",
        "name": "Free",
        "priceInr": 0,
        "billingCycle": "forever",
        "aiChatDailyLimit": 5,
        "features": [
            "AI Chat (5/day)",
            "Quiz Generator",
            "Flashcards",
        ],
    },
    "premium_student": {
        "id": "premium_student",
        "name": "Premium Student",
        "priceInr": 299,
        "billingCycle": "monthly",
        "aiChatDailyLimit": None,
        "features": [
            "Unlimited AI Tutor",
            "Resume Analyzer",
            "Interview Coach",
            "AI Roadmap",
            "Study Planner",
        ],
    },
    "college": {
        "id": "college",
        "name": "College Plan",
        "priceInr": 50000,
        "billingCycle": "yearly",
        "aiChatDailyLimit": None,
        "features": [
            "Unlimited Students",
            "Faculty Dashboard",
            "Analytics",
            "Placement Reports",
            "AI Question Paper Generator",
        ],
    },
}

FREE_ENDPOINTS = {"quiz", "flashcards"}
CHAT_ENDPOINTS = {"tutor", "voice-tutor", "doubt-solver"}
PREMIUM_STUDENT_ENDPOINTS = {"resume-analyzer", "interview-coach", "roadmap", "study-plan"}
COLLEGE_ENDPOINTS = {
    "question-paper",
    "placement-predictor",
    "performance-dashboard",
    "weak-topics",
    "progress-prediction",
    "recommendations",
    "exam-prep",
    "revision-planner",
    "career-mentor",
    "resume-builder",
    "ats-score",
    "internship-finder",
    "coding-assistant",
    "code-review",
    "notes",
    "skill-gap",
    "interview",
    "interview-simulator",
    "project-ideas",
    "research-summary",
    "hackathon-mentor",
}

API_COST_PER_CALL_INR = 0.50
PREMIUM_MONTHLY_PRICE = 299
COLLEGE_YEARLY_PRICE = 50000


def normalize_subscription(row):
    if not row:
        return default_subscription_payload(None)
    plan = row.get("plan") or "free"
    status = row.get("status") or "active"
    expires_at = row.get("expires_at")
    return {
        "plan": plan,
        "planName": PLANS.get(plan, PLANS["free"])["name"],
        "status": status,
        "aiChatDailyLimit": PLANS.get(plan, PLANS["free"]).get("aiChatDailyLimit"),
        "aiChatUsedToday": int(row.get("ai_chat_daily_count") or 0),
        "aiChatRemaining": _chat_remaining(plan, int(row.get("ai_chat_daily_count") or 0)),
        "startedAt": row["started_at"].strftime("%Y-%m-%d") if row.get("started_at") else None,
        "expiresAt": expires_at.strftime("%Y-%m-%d") if expires_at else None,
        "isPremium": plan in {"premium_student", "college"} and status == "active",
    }


def default_subscription_payload(user_id=None):
    return {
        "plan": "free",
        "planName": "Free",
        "status": "active",
        "aiChatDailyLimit": 5,
        "aiChatUsedToday": 0,
        "aiChatRemaining": 5,
        "startedAt": date.today().isoformat(),
        "expiresAt": None,
        "isPremium": False,
    }


def _chat_remaining(plan, used):
    limit = PLANS.get(plan, PLANS["free"]).get("aiChatDailyLimit")
    if limit is None:
        return None
    return max(0, limit - used)


def _effective_plan(subscription, role):
    if role == "admin":
        return "college"
    if not subscription:
        return "free"
    plan = subscription.get("plan") or "free"
    status = subscription.get("status") or "active"
    expires_at = subscription.get("expires_at")
    if status not in {"active", "trialing"}:
        return "free"
    if expires_at and isinstance(expires_at, datetime) and expires_at < datetime.utcnow():
        return "free"
    return plan


def check_ai_access(subscription_row, role, endpoint):
    # Bypass subscription checks in development mode
    if DEV_MODE:
        return {"allowed": True, "plan": "college"}
    
    effective_plan = _effective_plan(subscription_row, role)
    
    # Admin has full access
    if role == "admin":
        return {"allowed": True, "plan": "college"}
    
    # Free plan can access quiz and flashcards
    if effective_plan == "free":
        if endpoint in FREE_ENDPOINTS:
            return {"allowed": True, "plan": "free"}
        if endpoint in CHAT_ENDPOINTS:
            # Check daily limit
            used_today = int(subscription_row.get("ai_chat_daily_count") or 0) if subscription_row else 0
            limit = PLANS["free"]["aiChatDailyLimit"]
            if used_today < limit:
                return {"allowed": True, "plan": "free", "remaining": limit - used_today}
            else:
                return {
                    "allowed": False,
                    "plan": "free",
                    "message": f"Daily AI Chat limit ({limit}) exceeded. Upgrade to Premium for unlimited access.",
                    "upgradeRequired": True,
                    "upgradePlan": "premium_student",
                }
        # All other endpoints require premium
        return {
            "allowed": False,
            "plan": "free",
            "message": "This feature requires Premium Student plan.",
            "upgradeRequired": True,
            "upgradePlan": "premium_student",
        }
    
    # Premium Student plan
    if effective_plan == "premium_student":
        if endpoint in PREMIUM_STUDENT_ENDPOINTS or endpoint in FREE_ENDPOINTS or endpoint in CHAT_ENDPOINTS:
            return {"allowed": True, "plan": "premium_student"}
        # College-only features
        if endpoint in COLLEGE_ENDPOINTS:
            return {
                "allowed": False,
                "plan": "premium_student",
                "message": "This feature requires College plan.",
                "upgradeRequired": True,
                "upgradePlan": "college",
            }
        return {"allowed": True, "plan": "premium_student"}
    
    # College plan has full access
    if effective_plan == "college":
        return {"allowed": True, "plan": "college"}
    
    # Default to free
    return {"allowed": True, "plan": "free"}


def plan_expiry_for(plan):
    if plan == "premium_student":
        return datetime.utcnow() + timedelta(days=30)
    if plan == "college":
        return datetime.utcnow() + timedelta(days=365)
    return None


def endpoint_requires_chat_increment(endpoint):
    return endpoint in CHAT_ENDPOINTS


def build_revenue_metrics(subscription_rows, usage_rows, total_users):
    active_users = total_users
    premium_users = sum(
        1
        for row in subscription_rows
        if row.get("plan") in {"premium_student", "college"} and row.get("status") == "active"
    )
    premium_student_count = sum(
        1 for row in subscription_rows if row.get("plan") == "premium_student" and row.get("status") == "active"
    )
    college_count = sum(1 for row in subscription_rows if row.get("plan") == "college" and row.get("status") == "active")
    free_count = max(0, active_users - premium_users)

    monthly_revenue = (premium_student_count * PREMIUM_MONTHLY_PRICE) + int((college_count * COLLEGE_YEARLY_PRICE) / 12)
    api_cost = round(sum(float(row.get("cost_inr") or 0) for row in usage_rows), 2)
    if not usage_rows:
        api_cost = round(len(subscription_rows) * 2.5, 2)

    profit = round(monthly_revenue - api_cost, 2)

    plan_breakdown = [
        {"plan": "Free", "count": free_count, "mrr": 0},
        {"plan": "Premium Student", "count": premium_student_count, "mrr": premium_student_count * PREMIUM_MONTHLY_PRICE},
        {"plan": "College", "count": college_count, "mrr": int((college_count * COLLEGE_YEARLY_PRICE) / 12)},
    ]

    return {
        "activeUsers": active_users,
        "premiumUsers": premium_users,
        "freeUsers": free_count,
        "estimatedMonthlyRevenue": monthly_revenue,
        "apiCost": api_cost,
        "profit": profit,
        "planBreakdown": plan_breakdown,
        "currency": "INR",
    }
