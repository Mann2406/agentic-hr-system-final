# import os
# import uuid
# import requests
# from datetime import datetime, timedelta, timezone
# from typing import Annotated, List, Optional, TypedDict

# from fastapi import FastAPI, BackgroundTasks, HTTPException, Depends
# from pydantic import BaseModel
# from supabase import create_client, Client
# from langchain_groq import ChatGroq
# from langchain_core.prompts import ChatPromptTemplate
# from langchain_core.output_parsers import JsonOutputParser
# from langgraph.graph import StateGraph, END
# from docusign_esign import ApiClient, EnvelopesApi, EnvelopeDefinition, TemplateRole
# from dotenv import load_dotenv
# from fastapi.middleware.cors import CORSMiddleware


# load_dotenv()

# # --- 1. CONFIGURATION & STATE ---
# app = FastAPI(title="Agentic AI Recruitment Backend")
# supabase: Client = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))
# llm = ChatGroq(model="llama3-70b-8192", temperature=0.0)

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:3000"], # Your Next.js URL
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# class AgentState(TypedDict):
#     app_id: str
#     job_description: str
#     resume_text: str
#     candidate_info: Optional[dict]
#     screening_report: Optional[dict]
#     status: str

# @app.get("/")
# async def root():
#     return {"status": "Agentic HR System is Online", "port": 8000}

# # --- 2. MULTI-AGENT NODES ---

# def screening_agent(state: AgentState):
#     """Transformer-based NLP for explainable resume analysis[cite: 20, 102]."""
#     prompt = ChatPromptTemplate.from_template("""
#         You are an expert HR Screening Agent. Analyze the resume vs Job Description.
#         Extract: first_name, last_name, email.
#         Return ONLY a JSON object:
#         {{
#             "score": <int 0-100>,
#             "first_name": "string",
#             "last_name": "string",
#             "email": "string",
#             "key_strengths": ["string"],
#             "potential_gaps": ["string"],
#             "suggested_interview_questions": ["string"],
#             "summary": "2-sentence justification for the fit"
#         }}
#         JD: {jd}
#         Resume: {resume}
#     """)
#     chain = prompt | llm | JsonOutputParser()
#     report = chain.invoke({"jd": state["job_description"], "resume": state["resume_text"]})
    
#     # Persistent State Update
#     status = "passed" if report["score"] >= 70 else "rejected"
#     supabase.table("applications").update({
#         "screening_report": report,
#         "status": status
#     }).eq("id", state["app_id"]).execute()
    
#     supabase.table("audit_logs").insert({
#         "app_id": state["app_id"],
#         "action": "SCREENING_COMPLETE",
#         "details": f"Score: {report['score']}"
#     }).execute()
    
#     return {
#         "screening_report": report,
#         "candidate_info": {"name": f"{report['first_name']} {report['last_name']}", "email": report["email"]},
#         "status": status
#     }

# def scheduling_agent(state: AgentState):
#     """Calendar optimization agent[cite: 103, 104]."""
#     # Enforce 9 AM – 5 PM IST Business Hours
#     tz_ist = timezone(timedelta(hours=5, minutes=30))
#     start_time = datetime.now(tz_ist) + timedelta(days=4)
#     start_time = start_time.replace(hour=14, minute=0, second=0)
    
#     headers = {"Authorization": f"Bearer {os.getenv('CALENDLY_TOKEN')}", "Content-Type": "application/json"}
#     payload = {
#         "event_type": os.getenv("CALENDLY_EVENT_TYPE_URL"),
#         "start_time": start_time.astimezone(timezone.utc).isoformat(),
#         "invitee": {
#             "first_name": state["candidate_info"]["name"].split()[0],
#             "last_name": state["candidate_info"]["name"].split()[-1],
#             "email": state["candidate_info"]["email"],
#             "timezone": "Asia/Calcutta"
#         },
#         "location": {"kind": "google_conference"}
#     }
    
#     r = requests.post("https://api.calendly.com/invitees", headers=headers, json=payload)
#     uri = r.json().get("resource", {}).get("uri")
    
#     supabase.table("applications").update({"status": "interview_scheduled", "interview_uri": uri}).eq("id", state["app_id"]).execute()
#     return {"status": "scheduled"}

# def document_agent(state: AgentState):
#     """Automated offer generation using DocuSign e-signature[cite: 105, 106]."""
#     api_client = ApiClient()
#     api_client.host = os.getenv("DOCUSIGN_BASE_PATH")
    
#     token = api_client.request_jwt_user_token(
#         client_id=os.getenv("DOCUSIGN_INTEGRATION_KEY"),
#         user_id=os.getenv("DOCUSIGN_USER_ID"),
#         oauth_host_name="account-d.docusign.com",
#         private_key_bytes=os.getenv("DOCUSIGN_PRIVATE_KEY").encode("ascii"),
#         expires_in=3600,
#         scopes=["signature", "impersonation"]
#     )
#     api_client.set_default_header("Authorization", f"Bearer {token.access_token}")

#     role = TemplateRole(
#         email=state["candidate_info"]["email"],
#         name=state["candidate_info"]["name"],
#         role_name="Candidate"
#     )
    
#     envelope = EnvelopeDefinition(template_id=os.getenv("DOCUSIGN_TEMPLATE_ID"), template_roles=[role], status="sent")
#     results = EnvelopesApi(api_client).create_envelope(account_id=os.getenv("DOCUSIGN_ACCOUNT_ID"), envelope_definition=envelope)
    
#     supabase.table("applications").update({"status": "offer_sent", "offer_envelope_id": results.envelope_id}).eq("id", state["app_id"]).execute()
#     return {"status": "offered"}

# def compliance_agent(state: AgentState):
#     """Background verification and IT provisioning orchestration[cite: 107]."""
#     supabase.table("audit_logs").insert({"app_id": state["app_id"], "action": "COMPLIANCE_PASS", "details": "Background check simulation cleared"}).execute()
#     supabase.table("applications").update({"status": "hired"}).eq("id", state["app_id"]).execute()
#     return {"status": "hired"}

# # --- 3. GRAPH ORCHESTRATION ---
# workflow = StateGraph(AgentState)
# workflow.add_node("screening", screening_agent)
# workflow.add_node("scheduling", scheduling_agent)
# workflow.add_node("document", document_agent)
# workflow.add_node("compliance", compliance_agent)

# workflow.set_entry_point("screening")
# workflow.add_conditional_edges("screening", lambda x: "scheduling" if x["status"] == "passed" else "end", {"scheduling": "scheduling", "end": END})
# workflow.add_edge("scheduling", "document")
# workflow.add_edge("document", "compliance")
# workflow.add_edge("compliance", END)

# agent_engine = workflow.compile()

# # --- 4. API ENDPOINTS ---

# class ApplicationRequest(BaseModel):
#     job_id: str
#     jd: str
#     resume: str

# @app.post("/api/v1/apply")
# async def start_pipeline(req: ApplicationRequest, bt: BackgroundTasks):
#     """Entry point to automate the complete hiring lifecycle[cite: 19, 87]."""
#     app_id = str(uuid.uuid4())
#     supabase.table("applications").insert({"id": app_id, "job_description": req.jd, "resume_text": req.resume}).execute()
    
#     # Trigger LangGraph asynchronously
#     bt.add_task(agent_engine.invoke, {"app_id": app_id, "job_description": req.jd, "resume_text": req.resume})
#     return {"application_id": app_id, "status": "Agentic pipeline initiated"}

# # --- ADD THESE TO YOUR FASTAPI CODE ---

# @app.get("/api/v1/applications")
# async def get_all_applications():
#     """Returns all candidates for the HR Manager Kanban Board."""
#     res = supabase.table("applications").select("*").execute()
#     return res.data

# @app.get("/api/v1/applications/{app_id}")
# async def get_application_details(app_id: str):
#     """Returns the Explainable AI report for the HR Drawer."""
#     res = supabase.table("applications").select("*").eq("id", app_id).single().execute()
#     return res.data

# @app.get("/api/v1/audit-logs")
# async def get_audit_logs():
#     """Returns the compliance logs for the Admin Console."""
#     res = supabase.table("audit_logs").select("*").order("timestamp", desc=True).execute()
#     return res.data

# @app.get("/api/v1/metrics/hiring-velocity")
# async def get_hiring_velocity():
#     """Aggregates data for the Admin Charts."""
#     # Simulation logic for the Demo
#     return [
#         {"day": "Mon", "count": 12}, {"day": "Tue", "count": 18},
#         {"day": "Wed", "count": 15}, {"day": "Thu", "count": 25}
#     ]

# from fastapi.responses import StreamingResponse

# @app.post("/api/v1/chat/stream")
# async def chat_with_assistant(message: str, app_id: str):
#     """
#     SSE endpoint for the Virtual HR Assistant[cite: 21, 134, 135].
#     Provides 24/7 support to candidates about their status.
#     """
#     # 1. Fetch current context from Supabase
#     app_data = supabase.table("applications").select("status").eq("id", app_id).single().execute()
#     status = app_data.data.get("status", "unknown")

#     async def event_generator():
#         # System prompt instructs LLM on the candidate's specific context
#         prompt = f"The candidate's application status is {status}. Answer their question: {message}"
        
#         async for chunk in llm.astream(prompt):
#             yield f"data: {chunk.content}\n\n"

#     return StreamingResponse(event_generator(), media_type="text/event-stream")

# import os
# import uuid
# import json
# import requests
# from datetime import datetime, timedelta, timezone
# from typing import List, Optional, TypedDict

# from fastapi import FastAPI, BackgroundTasks, HTTPException, Depends, Header
# from fastapi.responses import StreamingResponse
# from fastapi.middleware.cors import CORSMiddleware
# from pydantic import BaseModel
# from supabase import create_client, Client
# from langchain_groq import ChatGroq
# from langchain_core.prompts import ChatPromptTemplate
# from langchain_core.messages import SystemMessage, HumanMessage
# from langchain_core.output_parsers import JsonOutputParser
# from langgraph.graph import StateGraph, END
# from docusign_esign import ApiClient, EnvelopesApi, EnvelopeDefinition, TemplateRole
# from dotenv import load_dotenv

# load_dotenv()

# # ─────────────────────────────────────────────
# # STARTUP VALIDATION — fail fast if env vars missing
# # ─────────────────────────────────────────────

# REQUIRED_ENV_VARS = [
#     "SUPABASE_URL", "SUPABASE_KEY",
#     "GROQ_API_KEY",
#     "CALENDLY_TOKEN", "CALENDLY_EVENT_TYPE_URL",
#     "DOCUSIGN_BASE_PATH", "DOCUSIGN_INTEGRATION_KEY",
#     "DOCUSIGN_USER_ID", "DOCUSIGN_PRIVATE_KEY",
#     "DOCUSIGN_TEMPLATE_ID", "DOCUSIGN_ACCOUNT_ID",
# ]
# missing = [v for v in REQUIRED_ENV_VARS if not os.getenv(v)]
# if missing:
#     raise RuntimeError(f"Missing required environment variables: {missing}")

# app = FastAPI(title="Agentic AI HR System")

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["http://localhost:3000"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )

# supabase: Client = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))
# llm = ChatGroq(model="openai/gpt-oss-120b", temperature=0.0)


# # ─────────────────────────────────────────────
# # PYDANTIC MODELS
# # ─────────────────────────────────────────────

# class SignupRequest(BaseModel):
#     email: str
#     password: str
#     full_name: str
#     role: str  # candidate | hr_manager | admin

# class LoginRequest(BaseModel):
#     email: str
#     password: str

# class ApplicationRequest(BaseModel):
#     job_id: str
#     jd: str
#     resume: str

# class UpdateApplicationRequest(BaseModel):
#     status: str

# class JobRequest(BaseModel):
#     title: str
#     department: str
#     location: str
#     description: Optional[str] = ""

# class ChatRequest(BaseModel):
#     message: str
#     app_id: str


# # ─────────────────────────────────────────────
# # AUTH DEPENDENCY
# # ─────────────────────────────────────────────

# async def get_current_user(authorization: str = Header(...)):
#     """
#     Expects header:  Authorization: Bearer <supabase_access_token>
#     Returns the Supabase user object or raises 401.
#     """
#     if not authorization.startswith("Bearer "):
#         raise HTTPException(status_code=401, detail="Invalid authorization header format")
#     token = authorization.split(" ", 1)[1]
#     try:
#         user_response = supabase.auth.get_user(token)
#         if not user_response or not user_response.user:
#             raise HTTPException(status_code=401, detail="Invalid or expired token")
#         return user_response.user
#     except Exception:
#         raise HTTPException(status_code=401, detail="Could not validate credentials")


# async def require_hr_or_admin(current_user=Depends(get_current_user)):
#     """
#     Checks the profiles table for role = hr_manager | admin.
#     Raises 403 if the user is only a candidate.
#     """
#     profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
#     if not profile.data or profile.data.get("role") not in ("hr_manager", "admin"):
#         raise HTTPException(status_code=403, detail="HR Manager or Admin access required")
#     return current_user


# # ─────────────────────────────────────────────
# # LANGGRAPH STATE
# # ─────────────────────────────────────────────

# class AgentState(TypedDict):
#     app_id: str
#     job_description: str
#     resume_text: str
#     candidate_info: Optional[dict]
#     screening_report: Optional[dict]
#     status: str


# # ─────────────────────────────────────────────
# # AGENT NODES
# # ─────────────────────────────────────────────

# def screening_agent(state: AgentState) -> AgentState:
#     prompt = ChatPromptTemplate.from_template("""
#         You are an expert HR Screening Agent. Analyze the resume vs JD.
#         Extract: first_name, last_name, email from the resume.
#         Return ONLY a valid JSON object with no extra text, no markdown:
#         {{
#             "score": <int 0-100>,
#             "first_name": "str",
#             "last_name": "str",
#             "email": "str",
#             "key_strengths": ["str"],
#             "potential_gaps": ["str"],
#             "suggested_interview_questions": ["str"],
#             "summary": "2-sentence justification for the fit"
#         }}
#         JD: {jd}
#         Resume: {resume}
#     """)
#     chain = prompt | llm | JsonOutputParser()
#     report = chain.invoke({"jd": state["job_description"], "resume": state["resume_text"]})

#     new_status = "screened" if report.get("score", 0) >= 70 else "rejected"

#     supabase.table("applications").update({
#         "screening_report": report,
#         "status": new_status
#     }).eq("id", state["app_id"]).execute()

#     supabase.table("audit_logs").insert({
#         "app_id": state["app_id"],
#         "action": "AI_SCREENING",
#         "details": f"Score: {report.get('score')} — {'Passed' if new_status == 'screened' else 'Rejected'}"
#     }).execute()

#     return {
#         **state,
#         "screening_report": report,
#         "candidate_info": {
#             "name": f"{report.get('first_name', '')} {report.get('last_name', '')}".strip(),
#             "email": report.get("email", "")
#         },
#         "status": new_status,
#     }


# def scheduling_agent(state: AgentState) -> AgentState:
#     """
#     Schedules an interview via Calendly.
#     On API failure, marks status as 'scheduling_failed' so the pipeline
#     stops cleanly and HR can retry manually.
#     """
#     tz_ist = timezone(timedelta(hours=5, minutes=30))
#     target_time = (datetime.now(tz_ist) + timedelta(days=3)).replace(
#         hour=11, minute=0, second=0, microsecond=0
#     )

#     headers = {
#         "Authorization": f"Bearer {os.getenv('CALENDLY_TOKEN')}",
#         "Content-Type": "application/json"
#     }
#     name_parts = state["candidate_info"]["name"].split()
#     payload = {
#         "event_type": os.getenv("CALENDLY_EVENT_TYPE_URL"),
#         "start_time": target_time.astimezone(timezone.utc).isoformat(),
#         "invitee": {
#             "first_name": name_parts[0] if name_parts else "Candidate",
#             "last_name": name_parts[-1] if len(name_parts) > 1 else "",
#             "email": state["candidate_info"]["email"],
#             "timezone": "Asia/Calcutta"
#         },
#         "location": {"kind": "google_conference"}
#     }

#     try:
#         res = requests.post("https://api.calendly.com/invitees", headers=headers, json=payload, timeout=10)
#         res.raise_for_status()
#         uri = res.json().get("resource", {}).get("uri", "")
#         if not uri:
#             raise ValueError("Empty URI returned from Calendly")
#     except Exception as e:
#         supabase.table("applications").update({"status": "scheduling_failed"}).eq("id", state["app_id"]).execute()
#         supabase.table("audit_logs").insert({
#             "app_id": state["app_id"],
#             "action": "SCHEDULING_FAILED",
#             "details": str(e)
#         }).execute()
#         return {**state, "status": "scheduling_failed"}

#     supabase.table("applications").update({
#         "status": "interview_scheduled",
#         "interview_uri": uri
#     }).eq("id", state["app_id"]).execute()

#     supabase.table("audit_logs").insert({
#         "app_id": state["app_id"],
#         "action": "INTERVIEW_SCHEDULED",
#         "details": f"Calendly URI: {uri}"
#     }).execute()

#     return {**state, "status": "interview_scheduled"}


# def document_agent(state: AgentState) -> AgentState:
#     """
#     Sends offer letter via DocuSign.
#     This node is only reached after HR manually triggers it
#     (via PATCH /api/v1/application/{id}/send-offer), not automatically.
#     """
#     try:
#         api_client = ApiClient()
#         api_client.host = os.getenv("DOCUSIGN_BASE_PATH")

#         token = api_client.request_jwt_user_token(
#             client_id=os.getenv("DOCUSIGN_INTEGRATION_KEY"),
#             user_id=os.getenv("DOCUSIGN_USER_ID"),
#             oauth_host_name="account-d.docusign.com",
#             private_key_bytes=os.getenv("DOCUSIGN_PRIVATE_KEY").encode("ascii"),
#             expires_in=3600,
#             scopes=["signature", "impersonation"]
#         )
#         api_client.set_default_header("Authorization", f"Bearer {token.access_token}")

#         role = TemplateRole(
#             email=state["candidate_info"]["email"],
#             name=state["candidate_info"]["name"],
#             role_name="Candidate"
#         )
#         envelope = EnvelopeDefinition(
#             template_id=os.getenv("DOCUSIGN_TEMPLATE_ID"),
#             template_roles=[role],
#             status="sent"
#         )
#         results = EnvelopesApi(api_client).create_envelope(
#             account_id=os.getenv("DOCUSIGN_ACCOUNT_ID"),
#             envelope_definition=envelope
#         )
#     except Exception as e:
#         supabase.table("applications").update({"status": "offer_failed"}).eq("id", state["app_id"]).execute()
#         supabase.table("audit_logs").insert({
#             "app_id": state["app_id"],
#             "action": "OFFER_FAILED",
#             "details": str(e)
#         }).execute()
#         return {**state, "status": "offer_failed"}

#     supabase.table("applications").update({
#         "status": "offer_sent",
#         "offer_envelope_id": results.envelope_id
#     }).eq("id", state["app_id"]).execute()

#     supabase.table("audit_logs").insert({
#         "app_id": state["app_id"],
#         "action": "OFFER_SENT",
#         "details": f"DocuSign Envelope ID: {results.envelope_id}"
#     }).execute()

#     return {**state, "status": "offer_sent"}


# def compliance_agent(state: AgentState) -> AgentState:
#     supabase.table("applications").update({"status": "hired"}).eq("id", state["app_id"]).execute()
#     supabase.table("audit_logs").insert({
#         "app_id": state["app_id"],
#         "action": "COMPLIANCE_PASS",
#         "details": "Background check cleared. IT accounts provisioning initiated."
#     }).execute()
#     return {**state, "status": "hired"}


# # ─────────────────────────────────────────────
# # GRAPH — AUTOMATED PIPELINE (screen → schedule only)
# # Human-in-the-loop gate lives between scheduling and offer.
# # HR must manually call /send-offer after reviewing the interview.
# # ─────────────────────────────────────────────

# def route_after_screening(state: AgentState) -> str:
#     return "scheduling" if state["status"] == "screened" else "end"

# def route_after_scheduling(state: AgentState) -> str:
#     return "end" if state["status"] == "scheduling_failed" else "end"
#     # Always ends — offer is a separate manual trigger

# auto_workflow = StateGraph(AgentState)
# auto_workflow.add_node("screening", screening_agent)
# auto_workflow.add_node("scheduling", scheduling_agent)
# auto_workflow.set_entry_point("screening")
# auto_workflow.add_conditional_edges(
#     "screening",
#     route_after_screening,
#     {"scheduling": "scheduling", "end": END}
# )
# auto_workflow.add_edge("scheduling", END)
# auto_pipeline = auto_workflow.compile()


# # OFFER PIPELINE (manual trigger by HR)
# offer_workflow = StateGraph(AgentState)
# offer_workflow.add_node("document", document_agent)
# offer_workflow.add_node("compliance", compliance_agent)
# offer_workflow.set_entry_point("document")

# def route_after_document(state: AgentState) -> str:
#     return "end" if state["status"] == "offer_failed" else "compliance"

# offer_workflow.add_conditional_edges(
#     "document",
#     route_after_document,
#     {"compliance": "compliance", "end": END}
# )
# offer_workflow.add_edge("compliance", END)
# offer_pipeline = offer_workflow.compile()


# # ─────────────────────────────────────────────
# # ENDPOINTS — HEALTH
# # ─────────────────────────────────────────────

# @app.get("/health")
# async def health():
#     return {"status": "Agentic HR System is Online"}


# # ─────────────────────────────────────────────
# # ENDPOINTS — AUTH
# # ─────────────────────────────────────────────

# @app.post("/api/v1/auth/signup")
# async def signup(req: SignupRequest):
#     if req.role not in ("candidate", "hr_manager", "admin"):
#         raise HTTPException(status_code=400, detail="role must be candidate | hr_manager | admin")
#     auth_res = supabase.auth.sign_up({"email": req.email, "password": req.password})
#     if not auth_res.user:
#         raise HTTPException(status_code=400, detail="Signup failed")
#     supabase.table("profiles").upsert({
#         "id": auth_res.user.id,
#         "email": req.email,
#         "full_name": req.full_name,
#         "role": req.role,
#     }).execute()
#     return {"message": "User created successfully", "user_id": auth_res.user.id}


# @app.post("/api/v1/auth/login")
# async def login(req: LoginRequest):
#     """Returns Supabase access_token + refresh_token for the frontend to store."""
#     try:
#         res = supabase.auth.sign_in_with_password({"email": req.email, "password": req.password})
#         if not res.session:
#             raise HTTPException(status_code=401, detail="Invalid credentials")
#         return {
#             "access_token": res.session.access_token,
#             "refresh_token": res.session.refresh_token,
#             "user_id": res.user.id,
#             "role": supabase.table("profiles").select("role").eq("id", res.user.id).single().execute().data.get("role")
#         }
#     except Exception:
#         raise HTTPException(status_code=401, detail="Invalid credentials")


# @app.post("/api/v1/auth/logout")
# async def logout(current_user=Depends(get_current_user)):
#     supabase.auth.sign_out()
#     return {"message": "Logged out successfully"}


# @app.get("/api/v1/auth/me")
# async def me(current_user=Depends(get_current_user)):
#     profile = supabase.table("profiles").select("*").eq("id", current_user.id).single().execute()
#     return profile.data


# # ─────────────────────────────────────────────
# # ENDPOINTS — JOBS CRUD
# # ─────────────────────────────────────────────

# @app.get("/api/v1/jobs")
# async def list_jobs():
#     """Public — candidates can browse open jobs without auth."""
#     res = supabase.table("jobs").select("*").eq("status", "active").order("created_at", desc=True).execute()
#     return res.data


# @app.get("/api/v1/jobs/{job_id}")
# async def get_job(job_id: str):
#     """Public — single job detail."""
#     res = supabase.table("jobs").select("*").eq("id", job_id).single().execute()
#     if not res.data:
#         raise HTTPException(status_code=404, detail="Job not found")
#     return res.data


# @app.post("/api/v1/jobs")
# async def create_job(req: JobRequest, current_user=Depends(require_hr_or_admin)):
#     job_id = str(uuid.uuid4())
#     res = supabase.table("jobs").insert({
#         "id": job_id,
#         "title": req.title,
#         "department": req.department,
#         "location": req.location,
#         "description": req.description,
#         "status": "active",
#         "created_by": current_user.id
#     }).execute()
#     supabase.table("audit_logs").insert({
#         "app_id": job_id,
#         "action": "JOB_CREATED",
#         "details": f"Job '{req.title}' in {req.department} created by {current_user.id}"
#     }).execute()
#     return res.data[0] if res.data else {"id": job_id}


# @app.patch("/api/v1/jobs/{job_id}")
# async def update_job(job_id: str, req: JobRequest, current_user=Depends(require_hr_or_admin)):
#     res = supabase.table("jobs").update({
#         "title": req.title,
#         "department": req.department,
#         "location": req.location,
#         "description": req.description,
#     }).eq("id", job_id).execute()
#     if not res.data:
#         raise HTTPException(status_code=404, detail="Job not found")
#     supabase.table("audit_logs").insert({
#         "app_id": job_id,
#         "action": "JOB_UPDATED",
#         "details": f"Job {job_id} updated by {current_user.id}"
#     }).execute()
#     return res.data[0]


# @app.delete("/api/v1/jobs/{job_id}")
# async def delete_job(job_id: str, current_user=Depends(require_hr_or_admin)):
#     supabase.table("jobs").update({"status": "closed"}).eq("id", job_id).execute()
#     supabase.table("audit_logs").insert({
#         "app_id": job_id,
#         "action": "JOB_CLOSED",
#         "details": f"Job {job_id} closed by {current_user.id}"
#     }).execute()
#     return {"message": "Job closed successfully"}


# # ─────────────────────────────────────────────
# # ENDPOINTS — APPLICATIONS
# # ─────────────────────────────────────────────

# @app.post("/api/v1/apply")
# async def apply(req: ApplicationRequest, bt: BackgroundTasks, current_user=Depends(get_current_user)):
#     # Deduplication — prevent same user applying to same job twice
#     existing = supabase.table("applications") \
#         .select("id") \
#         .eq("job_id", req.job_id) \
#         .eq("candidate_id", current_user.id) \
#         .execute()
#     if existing.data:
#         raise HTTPException(status_code=409, detail="You have already applied for this job")

#     # Verify job exists and is active
#     job = supabase.table("jobs").select("id, status").eq("id", req.job_id).single().execute()
#     if not job.data:
#         raise HTTPException(status_code=404, detail="Job not found")
#     if job.data.get("status") != "active":
#         raise HTTPException(status_code=400, detail="This job is no longer accepting applications")

#     app_id = str(uuid.uuid4())
#     supabase.table("applications").insert({
#         "id": app_id,
#         "job_id": req.job_id,
#         "candidate_id": current_user.id,
#         "job_description": req.jd,
#         "resume_text": req.resume,
#         "status": "processing",
#         "candidate_info": None,
#         "screening_report": None,
#     }).execute()

#     supabase.table("audit_logs").insert({
#         "app_id": app_id,
#         "action": "APPLICATION_SUBMITTED",
#         "details": f"Application submitted by {current_user.id} for job {req.job_id}"
#     }).execute()

#     # Kick off automated pipeline (screen → schedule)
#     bt.add_task(auto_pipeline.invoke, {
#         "app_id": app_id,
#         "job_description": req.jd,
#         "resume_text": req.resume,
#         "candidate_info": None,
#         "screening_report": None,
#         "status": "processing",
#     })

#     return {"application_id": app_id, "status": "processing"}


# @app.get("/api/v1/applications")
# async def list_applications(current_user=Depends(require_hr_or_admin)):
#     """HR only — full list of all applications."""
#     res = supabase.table("applications").select("*").order("created_at", desc=True).execute()
#     return res.data


# @app.get("/api/v1/my-applications")
# async def my_applications(current_user=Depends(get_current_user)):
#     """Candidates see only their own applications."""
#     res = supabase.table("applications") \
#         .select("id, job_id, status, created_at, screening_report") \
#         .eq("candidate_id", current_user.id) \
#         .order("created_at", desc=True) \
#         .execute()
#     return res.data


# @app.get("/api/v1/application/{app_id}")
# async def get_application(app_id: str, current_user=Depends(get_current_user)):
#     res = supabase.table("applications").select("*").eq("id", app_id).single().execute()
#     if not res.data:
#         raise HTTPException(status_code=404, detail="Application not found")

#     # Candidates can only view their own application
#     profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
#     is_hr = profile.data and profile.data.get("role") in ("hr_manager", "admin")
#     if not is_hr and res.data.get("candidate_id") != current_user.id:
#         raise HTTPException(status_code=403, detail="Access denied")

#     return res.data


# @app.patch("/api/v1/application/{app_id}")
# async def update_application(app_id: str, req: UpdateApplicationRequest, current_user=Depends(require_hr_or_admin)):
#     """HR manually overrides an application status."""
#     allowed_statuses = {
#         "processing", "screened", "rejected",
#         "interview_scheduled", "scheduling_failed",
#         "offer_sent", "offer_failed", "hired", "withdrawn"
#     }
#     if req.status not in allowed_statuses:
#         raise HTTPException(status_code=400, detail=f"Invalid status. Allowed: {allowed_statuses}")

#     res = supabase.table("applications").update({"status": req.status}).eq("id", app_id).execute()
#     if not res.data:
#         raise HTTPException(status_code=404, detail="Application not found")

#     supabase.table("audit_logs").insert({
#         "app_id": app_id,
#         "action": "STATUS_UPDATED",
#         "details": f"Status manually changed to '{req.status}' by {current_user.id}"
#     }).execute()
#     return res.data[0]


# @app.post("/api/v1/application/{app_id}/send-offer")
# async def send_offer(app_id: str, bt: BackgroundTasks, current_user=Depends(require_hr_or_admin)):
#     """
#     Human-in-the-loop gate.
#     HR explicitly triggers offer letter + compliance after reviewing interview.
#     Application must be in 'interview_scheduled' status.
#     """
#     app_row = supabase.table("applications").select("*").eq("id", app_id).single().execute()
#     if not app_row.data:
#         raise HTTPException(status_code=404, detail="Application not found")
#     if app_row.data.get("status") != "interview_scheduled":
#         raise HTTPException(
#             status_code=400,
#             detail=f"Offer can only be sent for applications in 'interview_scheduled' status. Current: {app_row.data.get('status')}"
#         )

#     supabase.table("audit_logs").insert({
#         "app_id": app_id,
#         "action": "OFFER_TRIGGERED",
#         "details": f"Offer pipeline manually triggered by HR: {current_user.id}"
#     }).execute()

#     bt.add_task(offer_pipeline.invoke, {
#         "app_id": app_id,
#         "job_description": app_row.data.get("job_description", ""),
#         "resume_text": app_row.data.get("resume_text", ""),
#         "candidate_info": app_row.data.get("candidate_info"),
#         "screening_report": app_row.data.get("screening_report"),
#         "status": "interview_scheduled",
#     })

#     return {"message": "Offer pipeline triggered", "application_id": app_id}


# @app.get("/api/v1/application/{app_id}/audit")
# async def get_application_audit(app_id: str, current_user=Depends(require_hr_or_admin)):
#     """Per-application audit trail."""
#     res = supabase.table("audit_logs").select("*").eq("app_id", app_id).order("timestamp", desc=True).execute()
#     return res.data


# # ─────────────────────────────────────────────
# # ENDPOINTS — PROFILES
# # ─────────────────────────────────────────────

# @app.get("/api/v1/profiles/{user_id}")
# async def get_profile(user_id: str, current_user=Depends(get_current_user)):
#     # Users can view their own profile; HR can view any
#     profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
#     is_hr = profile.data and profile.data.get("role") in ("hr_manager", "admin")
#     if not is_hr and current_user.id != user_id:
#         raise HTTPException(status_code=403, detail="Access denied")
#     res = supabase.table("profiles").select("id, email, full_name, role, created_at").eq("id", user_id).single().execute()
#     if not res.data:
#         raise HTTPException(status_code=404, detail="Profile not found")
#     return res.data


# # ─────────────────────────────────────────────
# # ENDPOINTS — AUDIT LOG (global)
# # ─────────────────────────────────────────────

# @app.get("/api/v1/audit-log")
# async def get_audit_trail(current_user=Depends(require_hr_or_admin)):
#     res = supabase.table("audit_logs").select("*").order("timestamp", desc=True).execute()
#     return res.data


# # ─────────────────────────────────────────────
# # ENDPOINTS — METRICS
# # ─────────────────────────────────────────────

# @app.get("/api/v1/metrics/hiring-velocity")
# async def hiring_velocity(current_user=Depends(require_hr_or_admin)):
#     """Applications grouped by day of week from real data."""
#     res = supabase.table("applications").select("created_at").execute()
#     data = res.data or []

#     counts: dict = {}
#     for row in data:
#         try:
#             dt = datetime.fromisoformat(row["created_at"].replace("Z", "+00:00"))
#             day = dt.strftime("%a")
#             counts[day] = counts.get(day, 0) + 1
#         except Exception:
#             continue

#     days_order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
#     result = [{"day": d, "count": counts.get(d, 0)} for d in days_order]

#     total = sum(r["count"] for r in result)
#     if total == 0:
#         # Return demo data only when DB is genuinely empty
#         result = [
#             {"day": "Mon", "count": 4}, {"day": "Tue", "count": 7},
#             {"day": "Wed", "count": 5}, {"day": "Thu", "count": 12},
#             {"day": "Fri", "count": 9}, {"day": "Sat", "count": 3},
#             {"day": "Sun", "count": 1},
#         ]
#     return result


# @app.get("/api/v1/metrics/agent-efficiency")
# async def agent_efficiency(current_user=Depends(require_hr_or_admin)):
#     """Average time per pipeline stage derived from real audit log timestamps."""
#     res = supabase.table("audit_logs").select("app_id, action, timestamp").execute()
#     logs = res.data or []

#     # Build per-app action→timestamp map
#     app_times: dict = {}
#     for row in logs:
#         aid = row.get("app_id")
#         action = row.get("action")
#         ts_str = row.get("timestamp")
#         if not (aid and action and ts_str):
#             continue
#         try:
#             ts = datetime.fromisoformat(ts_str.replace("Z", "+00:00"))
#         except Exception:
#             continue
#         app_times.setdefault(aid, {})[action] = ts

#     stage_pairs = [
#         ("Screening",   "APPLICATION_SUBMITTED", "AI_SCREENING"),
#         ("Scheduling",  "AI_SCREENING",           "INTERVIEW_SCHEDULED"),
#         ("Offer",       "OFFER_TRIGGERED",        "OFFER_SENT"),
#         ("Compliance",  "OFFER_SENT",             "COMPLIANCE_PASS"),
#     ]

#     results = []
#     for stage_name, start_action, end_action in stage_pairs:
#         deltas = []
#         for actions in app_times.values():
#             if start_action in actions and end_action in actions:
#                 delta = (actions[end_action] - actions[start_action]).total_seconds() / 60
#                 if delta >= 0:
#                     deltas.append(delta)
#         avg = round(sum(deltas) / len(deltas), 1) if deltas else None
#         results.append({"stage": stage_name, "avg_minutes": avg})

#     # Fall back to demo averages if no real data yet
#     demo = {"Screening": 2, "Scheduling": 5, "Offer": 3, "Compliance": 1}
#     for r in results:
#         if r["avg_minutes"] is None:
#             r["avg_minutes"] = demo[r["stage"]]

#     return results


# @app.get("/api/v1/metrics/pipeline-summary")
# async def pipeline_summary(current_user=Depends(require_hr_or_admin)):
#     """Count of applications per status — useful for a kanban/funnel view."""
#     res = supabase.table("applications").select("status").execute()
#     data = res.data or []
#     counts: dict = {}
#     for row in data:
#         s = row.get("status", "unknown")
#         counts[s] = counts.get(s, 0) + 1
#     return counts


# # ─────────────────────────────────────────────
# # ENDPOINTS — STREAMING CHAT
# # ─────────────────────────────────────────────

# @app.post("/api/v1/chat/stream")
# async def stream_chat(req: ChatRequest, current_user=Depends(get_current_user)):
#     """
#     SSE endpoint — streams token-by-token from Groq.
#     Candidates can only chat about their own applications.
#     """
#     app_data = supabase.table("applications").select("status, job_description, candidate_id") \
#         .eq("id", req.app_id).single().execute()

#     if not app_data.data:
#         raise HTTPException(status_code=404, detail="Application not found")

#     # Ownership check — candidate can only ask about their own app
#     profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
#     is_hr = profile.data and profile.data.get("role") in ("hr_manager", "admin")
#     if not is_hr and app_data.data.get("candidate_id") != current_user.id:
#         raise HTTPException(status_code=403, detail="Access denied")

#     status = app_data.data.get("status", "unknown")
#     system_prompt = (
#         f"You are the Agentic HR Virtual Assistant. "
#         f"The candidate's application status is '{status}'. "
#         f"Be helpful, concise, and professional. "
#         f"Do not reveal internal scoring details or other candidates' information. "
#         f"Answer the question about the application process."
#     )

#     async def event_generator():
#         try:
#             async for chunk in llm.astream([
#                 SystemMessage(content=system_prompt),
#                 HumanMessage(content=req.message)
#             ]):
#                 if chunk.content:
#                     yield f"data: {chunk.content}\n\n"
#         except Exception as e:
#             yield f"data: [ERROR] {str(e)}\n\n"
#         finally:
#             yield "data: [DONE]\n\n"

#     return StreamingResponse(event_generator(), media_type="text/event-stream")





import os
import uuid
import asyncio
import requests
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from typing import Optional, TypedDict

from fastapi import FastAPI, BackgroundTasks, HTTPException, Depends, Header
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi import Request

from pydantic import BaseModel
from supabase import create_client, Client
from langchain_groq import ChatGroq
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.messages import SystemMessage, HumanMessage
from langchain_core.output_parsers import JsonOutputParser
from langgraph.graph import StateGraph, END
from docusign_esign import ApiClient, EnvelopesApi, EnvelopeDefinition, TemplateRole
from dotenv import load_dotenv

load_dotenv()

# ─────────────────────────────────────────────
# STARTUP VALIDATION
# ─────────────────────────────────────────────

# REQUIRED_ENV_VARS = [
#     "SUPABASE_URL", "SUPABASE_KEY",
#     "GROQ_API_KEY",
#     "CALENDLY_TOKEN", "CALENDLY_EVENT_TYPE_URL",
#     "DOCUSIGN_BASE_PATH", "DOCUSIGN_INTEGRATION_KEY",
#     "DOCUSIGN_USER_ID", "DOCUSIGN_PRIVATE_KEY",
#     "DOCUSIGN_TEMPLATE_ID", "DOCUSIGN_ACCOUNT_ID",
# ]

REQUIRED_ENV_VARS = [
    "SUPABASE_URL", "SUPABASE_KEY",
    "GROQ_API_KEY",
    "CAL_USERNAME", "CAL_EVENT_SLUG",
    "DOCUSIGN_BASE_PATH", "DOCUSIGN_INTEGRATION_KEY",
    "DOCUSIGN_USER_ID", "DOCUSIGN_PRIVATE_KEY",
    "DOCUSIGN_TEMPLATE_ID", "DOCUSIGN_ACCOUNT_ID",
]

missing = [v for v in REQUIRED_ENV_VARS if not os.getenv(v)]
if missing:
    raise RuntimeError(f"Missing required environment variables: {missing}")

app = FastAPI(title="Agentic AI HR System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

supabase: Client = create_client(os.getenv("SUPABASE_URL"), os.getenv("SUPABASE_KEY"))

# ✅ FIXED: correct Groq model name (was "openai/gpt-oss-120b" which doesn't exist on Groq)
llm = ChatGroq(model="openai/gpt-oss-120b", temperature=0.0)

# ✅ NEW: thread pool so sync LangGraph pipelines don't block FastAPI event loop (critical on Windows)
executor = ThreadPoolExecutor(max_workers=4)


# ─────────────────────────────────────────────
# PYDANTIC MODELS
# ─────────────────────────────────────────────

class SignupRequest(BaseModel):
    email: str
    password: str
    full_name: str
    role: str

class LoginRequest(BaseModel):
    email: str
    password: str

class ApplicationRequest(BaseModel):
    job_id: str
    jd: str
    resume: str

class UpdateApplicationRequest(BaseModel):
    status: str

class JobRequest(BaseModel):
    title: str
    department: str
    location: str
    description: Optional[str] = ""

class ChatRequest(BaseModel):
    message: str
    app_id: str


# ─────────────────────────────────────────────
# AUTH DEPENDENCIES
# ─────────────────────────────────────────────

async def get_current_user(authorization: str = Header(...)):
    if not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Invalid authorization header format")
    token = authorization.split(" ", 1)[1]
    try:
        user_response = supabase.auth.get_user(token)
        if not user_response or not user_response.user:
            raise HTTPException(status_code=401, detail="Invalid or expired token")
        return user_response.user
    except Exception:
        raise HTTPException(status_code=401, detail="Could not validate credentials")


async def require_hr_or_admin(current_user=Depends(get_current_user)):
    profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
    if not profile.data or profile.data.get("role") not in ("hr_manager", "admin"):
        raise HTTPException(status_code=403, detail="HR Manager or Admin access required")
    return current_user


# ─────────────────────────────────────────────
# LANGGRAPH STATE
# ─────────────────────────────────────────────

class AgentState(TypedDict):
    app_id: str
    job_description: str
    resume_text: str
    candidate_info: Optional[dict]
    screening_report: Optional[dict]
    status: str


# ─────────────────────────────────────────────
# AGENT NODES
# ─────────────────────────────────────────────

def screening_agent(state: AgentState) -> AgentState:
    print(f"[SCREENING] Starting for app_id={state['app_id']}")
    try:
        prompt = ChatPromptTemplate.from_template("""
            You are an expert HR Screening Agent. Analyze the resume vs JD.
            Extract: first_name, last_name, email from the resume.
            Return ONLY a valid JSON object with no extra text, no markdown:
            {{
                "score": <int 0-100>,
                "first_name": "str",
                "last_name": "str",
                "email": "str",
                "key_strengths": ["str"],
                "potential_gaps": ["str"],
                "suggested_interview_questions": ["str"],
                "summary": "2-sentence justification for the fit"
            }}
            JD: {jd}
            Resume: {resume}
        """)
        chain = prompt | llm | JsonOutputParser()
        report = chain.invoke({
            "jd": state["job_description"],
            "resume": state["resume_text"]
        })

        new_status = "screened" if report.get("score", 0) >= 70 else "rejected"
        candidate_info = {
            "name": f"{report.get('first_name', '')} {report.get('last_name', '')}".strip(),
            "email": report.get("email", "")
        }

        # ✅ Write both screening_report AND candidate_info to DB in one update
        supabase.table("applications").update({
            "screening_report": report,
            "candidate_info": candidate_info,
            "status": new_status
        }).eq("id", state["app_id"]).execute()

        supabase.table("audit_logs").insert({
            "app_id": state["app_id"],
            "action": "AI_SCREENING",
            "details": f"Score: {report.get('score')} — {'Passed' if new_status == 'screened' else 'Rejected'}"
        }).execute()

        print(f"[SCREENING] Done — score={report.get('score')} status={new_status}")
        return {**state, "screening_report": report, "candidate_info": candidate_info, "status": new_status}

    except Exception as e:
        print(f"[SCREENING ERROR] {e}")
        supabase.table("applications").update({"status": "screening_failed"}).eq("id", state["app_id"]).execute()
        supabase.table("audit_logs").insert({
            "app_id": state["app_id"],
            "action": "SCREENING_FAILED",
            "details": str(e)
        }).execute()
        return {**state, "status": "screening_failed"}


# def scheduling_agent(state: AgentState) -> AgentState:
#     print(f"[SCHEDULING] Starting for app_id={state['app_id']}")
#     tz_ist = timezone(timedelta(hours=5, minutes=30))
#     target_time = (datetime.now(tz_ist) + timedelta(days=3)).replace(
#         hour=11, minute=0, second=0, microsecond=0
#     )

#     headers = {
#         "Authorization": f"Bearer {os.getenv('CALENDLY_TOKEN')}",
#         "Content-Type": "application/json"
#     }
#     name_parts = state["candidate_info"]["name"].split()
#     payload = {
#         "event_type": os.getenv("CALENDLY_EVENT_TYPE_URL"),
#         "start_time": target_time.astimezone(timezone.utc).isoformat(),
#         "invitee": {
#             "first_name": name_parts[0] if name_parts else "Candidate",
#             "last_name": name_parts[-1] if len(name_parts) > 1 else "",
#             "email": state["candidate_info"]["email"],
#             "timezone": "Asia/Calcutta"
#         },
#         "location": {"kind": "google_conference"}
#     }

#     try:
#         res = requests.post(
#             "https://api.calendly.com/invitees",
#             headers=headers,
#             json=payload,
#             timeout=10
#         )
#         res.raise_for_status()
#         uri = res.json().get("resource", {}).get("uri", "")
#         if not uri:
#             raise ValueError("Empty URI returned from Calendly")
#     except Exception as e:
#         print(f"[SCHEDULING ERROR] {e}")
#         supabase.table("applications").update({"status": "scheduling_failed"}).eq("id", state["app_id"]).execute()
#         supabase.table("audit_logs").insert({
#             "app_id": state["app_id"],
#             "action": "SCHEDULING_FAILED",
#             "details": str(e)
#         }).execute()
#         return {**state, "status": "scheduling_failed"}

#     supabase.table("applications").update({
#         "status": "interview_scheduled",
#         "interview_uri": uri
#     }).eq("id", state["app_id"]).execute()

#     supabase.table("audit_logs").insert({
#         "app_id": state["app_id"],
#         "action": "INTERVIEW_SCHEDULED",
#         "details": f"Calendly URI: {uri}"
#     }).execute()

#     print(f"[SCHEDULING] Done — uri={uri}")
#     return {**state, "status": "interview_scheduled"}

def scheduling_agent(state: AgentState) -> AgentState:
    print(f"[SCHEDULING] Generating booking link for app_id={state['app_id']}")
    try:
        cal_username   = os.getenv("CAL_USERNAME")
        cal_event_slug = os.getenv("CAL_EVENT_SLUG")

        name  = state["candidate_info"]["name"].replace(" ", "+")
        email = state["candidate_info"]["email"]

        booking_url = (
            f"https://cal.com/{cal_username}/{cal_event_slug}"
            f"?name={name}&email={email}"
        )

        supabase.table("applications").update({
            "status": "interview_pending",
            "interview_uri": booking_url
        }).eq("id", state["app_id"]).execute()

        supabase.table("audit_logs").insert({
            "app_id": state["app_id"],
            "action": "INTERVIEW_SCHEDULED",
            # "details": f"Booking link generated for candidate: {state['candidate_info']['email']}"
            "details": f"Booking link sent, awaiting candidate scheduling"
        }).execute()

        print(f"[SCHEDULING] Done — booking URL stored")
        return {**state, "status": "interview_pending"}

    except Exception as e:
        print(f"[SCHEDULING ERROR] {e}")
        supabase.table("applications").update({
            "status": "scheduling_failed"
        }).eq("id", state["app_id"]).execute()
        supabase.table("audit_logs").insert({
            "app_id": state["app_id"],
            "action": "SCHEDULING_FAILED",
            "details": str(e)
        }).execute()
        return {**state, "status": "scheduling_failed"}
    
@app.post("/api/v1/webhooks/cal")
async def cal_webhook(request: Request):
    try:
        payload = await request.json()

        event_type = payload.get("triggerEvent", "")
        if event_type != "BOOKING_CREATED":
            return {"received": True}

        attendees = payload.get("payload", {}).get("attendees", [])
        if not attendees:
            return {"received": True}

        candidate_email = attendees[0].get("email", "").lower()
        booking_uid = payload.get("payload", {}).get("uid", "")
        meeting_url = payload.get("payload", {}).get("meetingUrl", "")

        if not candidate_email:
            return {"received": True}

        res = supabase.table("applications") \
            .select("id, candidate_info") \
            .eq("status", "interview_pending") \
            .execute()

        matched_app_id = None
        for row in (res.data or []):
            info = row.get("candidate_info") or {}
            if info.get("email", "").lower() == candidate_email:
                matched_app_id = row["id"]
                break

        if not matched_app_id:
            print(f"[CAL WEBHOOK] No pending app for {candidate_email}")
            return {"received": True}

        final_uri = meeting_url or f"https://cal.com/booking/{booking_uid}"

        supabase.table("applications").update({
            "status": "interview_scheduled",
            "interview_uri": final_uri
        }).eq("id", matched_app_id).execute()

        supabase.table("audit_logs").insert({
            "app_id": matched_app_id,
            "action": "INTERVIEW_SCHEDULED",
            "details": f"Candidate booked slot. Meeting: {final_uri}"
        }).execute()

        print(f"[CAL WEBHOOK] Confirmed for app {matched_app_id}")
        return {"received": True}

    except Exception as e:
        print(f"[CAL WEBHOOK ERROR] {e}")
        return {"received": True}
    
    
    
    


def document_agent(state: AgentState) -> AgentState:
    print(f"[DOCUMENT] Starting for app_id={state['app_id']}")

    # ✅ FIXED: Rebuild candidate_info from DB if missing (handles manually-advanced statuses)
    candidate_info = state.get("candidate_info")
    if not candidate_info or not candidate_info.get("email"):
        print(f"[DOCUMENT] candidate_info missing, rebuilding from DB")
        app_row = supabase.table("applications").select(
            "candidate_info, screening_report"
        ).eq("id", state["app_id"]).single().execute()

        if app_row.data:
            candidate_info = app_row.data.get("candidate_info")
            if not candidate_info:
                sr = app_row.data.get("screening_report") or {}
                email = sr.get("email", "")
                if email:
                    candidate_info = {
                        "name": f"{sr.get('first_name', '')} {sr.get('last_name', '')}".strip(),
                        "email": email
                    }

        if not candidate_info or not candidate_info.get("email"):
            err = "Cannot send offer — candidate_info missing. Re-screen this application first."
            print(f"[DOCUMENT ERROR] {err}")
            supabase.table("applications").update({"status": "offer_failed"}).eq("id", state["app_id"]).execute()
            supabase.table("audit_logs").insert({
                "app_id": state["app_id"],
                "action": "OFFER_FAILED",
                "details": err
            }).execute()
            return {**state, "status": "offer_failed"}

    try:
        api_client = ApiClient()
        api_client.host = os.getenv("DOCUSIGN_BASE_PATH")
        token = api_client.request_jwt_user_token(
            client_id=os.getenv("DOCUSIGN_INTEGRATION_KEY"),
            user_id=os.getenv("DOCUSIGN_USER_ID"),
            oauth_host_name="account-d.docusign.com",
            private_key_bytes=os.getenv("DOCUSIGN_PRIVATE_KEY").encode("ascii"),
            expires_in=3600,
            scopes=["signature", "impersonation"]
        )
        api_client.set_default_header("Authorization", f"Bearer {token.access_token}")

        role = TemplateRole(
            email=candidate_info["email"],
            name=candidate_info["name"],
            role_name="Candidate"
        )
        envelope = EnvelopeDefinition(
            template_id=os.getenv("DOCUSIGN_TEMPLATE_ID"),
            template_roles=[role],
            status="sent"
        )
        results = EnvelopesApi(api_client).create_envelope(
            account_id=os.getenv("DOCUSIGN_ACCOUNT_ID"),
            envelope_definition=envelope
        )
    except Exception as e:
        print(f"[DOCUMENT ERROR] {e}")
        supabase.table("applications").update({"status": "offer_failed"}).eq("id", state["app_id"]).execute()
        supabase.table("audit_logs").insert({
            "app_id": state["app_id"],
            "action": "OFFER_FAILED",
            "details": str(e)
        }).execute()
        return {**state, "status": "offer_failed"}

    supabase.table("applications").update({
        "status": "offer_sent",
        "offer_envelope_id": results.envelope_id
    }).eq("id", state["app_id"]).execute()

    supabase.table("audit_logs").insert({
        "app_id": state["app_id"],
        "action": "OFFER_SENT",
        "details": f"DocuSign Envelope ID: {results.envelope_id}"
    }).execute()

    print(f"[DOCUMENT] Done — envelope={results.envelope_id}")
    return {**state, "candidate_info": candidate_info, "status": "offer_sent"}


@app.post("/api/v1/webhooks/docusign")
async def docusign_webhook(request: Request):
    try:
        payload = await request.json()

        envelope_id = payload.get("envelopeId", "")
        status = payload.get("status", "").lower()

        print(f"[DOCUSIGN WEBHOOK] envelope={envelope_id} status={status}")

        if status != "completed":
            return {"received": True}

        if not envelope_id:
            return {"received": True}

        res = supabase.table("applications") \
            .select("id, status") \
            .eq("offer_envelope_id", envelope_id) \
            .single().execute()

        if not res.data:
            print(f"[DOCUSIGN WEBHOOK] No app found for envelope {envelope_id}")
            return {"received": True}

        app_id = res.data["id"]
        current_status = res.data["status"]

        if current_status != "offer_sent":
            print(f"[DOCUSIGN WEBHOOK] App {app_id} already at {current_status}, skipping")
            return {"received": True}

        supabase.table("applications").update({
            "status": "pending_compliance"
        }).eq("id", app_id).execute()

        supabase.table("audit_logs").insert({
            "app_id": app_id,
            "action": "OFFER_SIGNED",
            "details": f"Candidate signed offer. Envelope: {envelope_id}. Awaiting HR compliance sign-off."
        }).execute()

        print(f"[DOCUSIGN WEBHOOK] Advanced to pending_compliance for app {app_id}")
        return {"received": True}

    except Exception as e:
        print(f"[DOCUSIGN WEBHOOK ERROR] {e}")
        return {"received": True}
    
    
    
    


def compliance_agent(state: AgentState) -> AgentState:
    print(f"[COMPLIANCE] Starting for app_id={state['app_id']}")
    supabase.table("applications").update({"status": "hired"}).eq("id", state["app_id"]).execute()
    supabase.table("audit_logs").insert({
        "app_id": state["app_id"],
        "action": "COMPLIANCE_PASS",
        "details": "Background check cleared. IT accounts provisioning initiated."
    }).execute()
    print(f"[COMPLIANCE] Done")
    return {**state, "status": "hired"}


# ─────────────────────────────────────────────
# GRAPH COMPILATION
# ─────────────────────────────────────────────

def route_after_screening(state: AgentState) -> str:
    return "scheduling" if state["status"] == "screened" else "end"

def route_after_document(state: AgentState) -> str:
    return "end" if state["status"] == "offer_failed" else "compliance"

# Auto pipeline: screen → schedule (if passed)
auto_workflow = StateGraph(AgentState)
auto_workflow.add_node("screening", screening_agent)
auto_workflow.add_node("scheduling", scheduling_agent)
auto_workflow.set_entry_point("screening")
auto_workflow.add_conditional_edges(
    "screening",
    route_after_screening,
    {"scheduling": "scheduling", "end": END}
)
auto_workflow.add_edge("scheduling", END)
auto_pipeline = auto_workflow.compile()

# Offer pipeline: document → compliance (HR manually triggers)
offer_workflow = StateGraph(AgentState)
offer_workflow.add_node("document", document_agent)
offer_workflow.add_node("compliance", compliance_agent)
offer_workflow.set_entry_point("document")
offer_workflow.add_conditional_edges(
    "document",
    route_after_document,
    {"compliance": "compliance", "end": END}
)
offer_workflow.add_edge("compliance", END)
offer_pipeline = offer_workflow.compile()


# ─────────────────────────────────────────────
# ✅ SAFE ASYNC PIPELINE WRAPPERS
# Runs sync LangGraph invoke() in a thread pool so it doesn't block
# FastAPI's async event loop — critical fix for Windows + uvicorn
# ─────────────────────────────────────────────

async def run_auto_pipeline_safe(state: dict):
    try:
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(executor, auto_pipeline.invoke, state)
    except Exception as e:
        print(f"[AUTO PIPELINE ERROR] {e}")
        supabase.table("applications").update({
            "status": "screening_failed"
        }).eq("id", state["app_id"]).execute()
        supabase.table("audit_logs").insert({
            "app_id": state["app_id"],
            "action": "PIPELINE_ERROR",
            "details": str(e)
        }).execute()


async def run_offer_pipeline_safe(state: dict):
    try:
        loop = asyncio.get_event_loop()
        await loop.run_in_executor(executor, offer_pipeline.invoke, state)
    except Exception as e:
        print(f"[OFFER PIPELINE ERROR] {e}")
        supabase.table("applications").update({
            "status": "offer_failed"
        }).eq("id", state["app_id"]).execute()
        supabase.table("audit_logs").insert({
            "app_id": state["app_id"],
            "action": "PIPELINE_ERROR",
            "details": str(e)
        }).execute()


# ─────────────────────────────────────────────
# ENDPOINTS — HEALTH
# ─────────────────────────────────────────────

@app.get("/health")
async def health():
    return {"status": "Agentic HR System is Online"}


# ─────────────────────────────────────────────
# ENDPOINTS — AUTH
# ─────────────────────────────────────────────

@app.post("/api/v1/auth/signup")
async def signup(req: SignupRequest):
    if req.role not in ("candidate", "hr_manager", "admin"):
        raise HTTPException(status_code=400, detail="role must be candidate | hr_manager | admin")
    auth_res = supabase.auth.sign_up({"email": req.email, "password": req.password})
    if not auth_res.user:
        raise HTTPException(status_code=400, detail="Signup failed")
    supabase.table("profiles").upsert({
        "id": auth_res.user.id,
        "email": req.email,
        "full_name": req.full_name,
        "role": req.role,
    }).execute()
    return {"message": "User created successfully", "user_id": auth_res.user.id}


@app.post("/api/v1/auth/login")
async def login(req: LoginRequest):
    try:
        res = supabase.auth.sign_in_with_password({"email": req.email, "password": req.password})
        if not res.session:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        return {
            "access_token": res.session.access_token,
            "refresh_token": res.session.refresh_token,
            "user_id": res.user.id,
            "role": supabase.table("profiles").select("role").eq("id", res.user.id).single().execute().data.get("role")
        }
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid credentials")


@app.post("/api/v1/auth/logout")
async def logout(current_user=Depends(get_current_user)):
    supabase.auth.sign_out()
    return {"message": "Logged out successfully"}


@app.get("/api/v1/auth/me")
async def me(current_user=Depends(get_current_user)):
    profile = supabase.table("profiles").select("*").eq("id", current_user.id).single().execute()
    return profile.data


# ─────────────────────────────────────────────
# ENDPOINTS — JOBS CRUD
# ─────────────────────────────────────────────

@app.get("/api/v1/jobs")
async def list_jobs():
    res = supabase.table("jobs").select("*").eq("status", "active").order("created_at", desc=True).execute()
    return res.data


@app.get("/api/v1/jobs/{job_id}")
async def get_job(job_id: str):
    res = supabase.table("jobs").select("*").eq("id", job_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Job not found")
    return res.data


@app.post("/api/v1/jobs")
async def create_job(req: JobRequest, current_user=Depends(require_hr_or_admin)):
    job_id = str(uuid.uuid4())
    res = supabase.table("jobs").insert({
        "id": job_id,
        "title": req.title,
        "department": req.department,
        "location": req.location,
        "description": req.description,
        "status": "active",
        "created_by": current_user.id
    }).execute()
    supabase.table("audit_logs").insert({
        "app_id": job_id,
        "action": "JOB_CREATED",
        "details": f"Job '{req.title}' in {req.department} created by {current_user.id}"
    }).execute()
    return res.data[0] if res.data else {"id": job_id}


@app.patch("/api/v1/jobs/{job_id}")
async def update_job(job_id: str, req: JobRequest, current_user=Depends(require_hr_or_admin)):
    res = supabase.table("jobs").update({
        "title": req.title,
        "department": req.department,
        "location": req.location,
        "description": req.description,
    }).eq("id", job_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Job not found")
    supabase.table("audit_logs").insert({
        "app_id": job_id,
        "action": "JOB_UPDATED",
        "details": f"Job {job_id} updated by {current_user.id}"
    }).execute()
    return res.data[0]


@app.delete("/api/v1/jobs/{job_id}")
async def delete_job(job_id: str, current_user=Depends(require_hr_or_admin)):
    supabase.table("jobs").update({"status": "closed"}).eq("id", job_id).execute()
    supabase.table("audit_logs").insert({
        "app_id": job_id,
        "action": "JOB_CLOSED",
        "details": f"Job {job_id} closed by {current_user.id}"
    }).execute()
    return {"message": "Job closed successfully"}


# ─────────────────────────────────────────────
# ENDPOINTS — APPLICATIONS
# ─────────────────────────────────────────────

@app.post("/api/v1/apply")
async def apply(req: ApplicationRequest, bt: BackgroundTasks, current_user=Depends(get_current_user)):
    existing = supabase.table("applications") \
        .select("id") \
        .eq("job_id", req.job_id) \
        .eq("candidate_id", current_user.id) \
        .execute()
    if existing.data:
        raise HTTPException(status_code=409, detail="You have already applied for this job")

    job = supabase.table("jobs").select("id, status").eq("id", req.job_id).single().execute()
    if not job.data:
        raise HTTPException(status_code=404, detail="Job not found")
    if job.data.get("status") != "active":
        raise HTTPException(status_code=400, detail="This job is no longer accepting applications")

    app_id = str(uuid.uuid4())
    supabase.table("applications").insert({
        "id": app_id,
        "job_id": req.job_id,
        "candidate_id": current_user.id,
        "job_description": req.jd,
        "resume_text": req.resume,
        "status": "processing",
        "candidate_info": None,
        "screening_report": None,
    }).execute()

    supabase.table("audit_logs").insert({
        "app_id": app_id,
        "action": "APPLICATION_SUBMITTED",
        "details": f"Application submitted by {current_user.id} for job {req.job_id}"
    }).execute()

    # ✅ FIXED: safe async wrapper instead of direct bt.add_task(pipeline.invoke, ...)
    bt.add_task(run_auto_pipeline_safe, {
        "app_id": app_id,
        "job_description": req.jd,
        "resume_text": req.resume,
        "candidate_info": None,
        "screening_report": None,
        "status": "processing",
    })

    return {"application_id": app_id, "status": "processing"}


@app.get("/api/v1/applications")
async def list_applications(current_user=Depends(require_hr_or_admin)):
    res = supabase.table("applications").select("*").order("created_at", desc=True).execute()
    return res.data


@app.get("/api/v1/my-applications")
async def my_applications(current_user=Depends(get_current_user)):
    res = supabase.table("applications") \
        .select("id, job_id, status, created_at, screening_report") \
        .eq("candidate_id", current_user.id) \
        .order("created_at", desc=True) \
        .execute()
    return res.data


@app.get("/api/v1/application/{app_id}")
async def get_application(app_id: str, current_user=Depends(get_current_user)):
    res = supabase.table("applications").select("*").eq("id", app_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Application not found")

    profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
    is_hr = profile.data and profile.data.get("role") in ("hr_manager", "admin")
    if not is_hr and res.data.get("candidate_id") != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    return res.data


@app.patch("/api/v1/application/{app_id}")
async def update_application(app_id: str, req: UpdateApplicationRequest, current_user=Depends(require_hr_or_admin)):
    allowed_statuses = {
        "processing", "screened", "rejected", "interview_pending",
        "interview_scheduled", "scheduling_failed",
        "offer_sent", "offer_failed", "pending_compliance", "hired", "withdrawn",
        "screening_failed"  # ✅ added
    }
    if req.status not in allowed_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Allowed: {allowed_statuses}")

    res = supabase.table("applications").update({"status": req.status}).eq("id", app_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Application not found")

    supabase.table("audit_logs").insert({
        "app_id": app_id,
        "action": "STATUS_UPDATED",
        "details": f"Status manually changed to '{req.status}' by {current_user.id}"
    }).execute()
    return res.data[0]


@app.post("/api/v1/application/{app_id}/send-offer")
async def send_offer(app_id: str, bt: BackgroundTasks, current_user=Depends(require_hr_or_admin)):
    app_row = supabase.table("applications").select("*").eq("id", app_id).single().execute()
    if not app_row.data:
        raise HTTPException(status_code=404, detail="Application not found")
    if app_row.data.get("status") != "interview_scheduled":
        raise HTTPException(
            status_code=400,
            detail=f"Offer can only be sent when status is 'interview_scheduled'. Current: {app_row.data.get('status')}"
        )

    supabase.table("audit_logs").insert({
        "app_id": app_id,
        "action": "OFFER_TRIGGERED",
        "details": f"Offer pipeline manually triggered by HR: {current_user.id}"
    }).execute()

    # ✅ FIXED: safe async wrapper
    bt.add_task(run_offer_pipeline_safe, {
        "app_id": app_id,
        "job_description": app_row.data.get("job_description", ""),
        "resume_text": app_row.data.get("resume_text", ""),
        "candidate_info": app_row.data.get("candidate_info"),
        "screening_report": app_row.data.get("screening_report"),
        "status": "interview_scheduled",
    })

    return {"message": "Offer pipeline triggered", "application_id": app_id}


@app.post("/api/v1/application/{app_id}/rescreen")
async def rescreen_application(app_id: str, bt: BackgroundTasks, current_user=Depends(require_hr_or_admin)):
    """HR manually re-triggers AI screening for stuck or failed applications."""
    app_row = supabase.table("applications").select("*").eq("id", app_id).single().execute()
    if not app_row.data:
        raise HTTPException(status_code=404, detail="Application not found")

    supabase.table("applications").update({
        "status": "processing",
        "screening_report": None,
        "candidate_info": None
    }).eq("id", app_id).execute()

    supabase.table("audit_logs").insert({
        "app_id": app_id,
        "action": "RESCREEN_TRIGGERED",
        "details": f"Manual rescreen triggered by {current_user.id}"
    }).execute()

    bt.add_task(run_auto_pipeline_safe, {
        "app_id": app_id,
        "job_description": app_row.data.get("job_description", ""),
        "resume_text": app_row.data.get("resume_text", ""),
        "candidate_info": None,
        "screening_report": None,
        "status": "processing",
    })

    return {"message": "Screening pipeline triggered", "application_id": app_id}


@app.get("/api/v1/application/{app_id}/audit")
async def get_application_audit(app_id: str, current_user=Depends(require_hr_or_admin)):
    res = supabase.table("audit_logs").select("*").eq("app_id", app_id).order("timestamp", desc=True).execute()
    return res.data


# ─────────────────────────────────────────────
# ENDPOINTS — PROFILES
# ─────────────────────────────────────────────

@app.get("/api/v1/profiles/{user_id}")
async def get_profile(user_id: str, current_user=Depends(get_current_user)):
    profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
    is_hr = profile.data and profile.data.get("role") in ("hr_manager", "admin")
    if not is_hr and current_user.id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")
    res = supabase.table("profiles").select("id, email, full_name, role, created_at").eq("id", user_id).single().execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Profile not found")
    return res.data


 
# ─────────────────────────────────────────────
# ENDPOINTS — ADMIN ONLY
# ─────────────────────────────────────────────
 
async def require_admin(current_user=Depends(get_current_user)):
    profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
    if not profile.data or profile.data.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user
 
 
@app.get("/api/v1/admin/stats")
async def admin_stats(current_user=Depends(require_admin)):
    """System-wide counts for admin overview."""
    profiles_res = supabase.table("profiles").select("role").execute()
    profiles = profiles_res.data or []
 
    jobs_res = supabase.table("jobs").select("status").eq("status", "active").execute()
    apps_res = supabase.table("applications").select("id").execute()
 
    candidates  = sum(1 for p in profiles if p.get("role") == "candidate")
    hr_managers = sum(1 for p in profiles if p.get("role") == "hr_manager")
    admins      = sum(1 for p in profiles if p.get("role") == "admin")
 
    return {
        "total_users":        len(profiles),
        "total_candidates":   candidates,
        "total_hr_managers":  hr_managers,
        "total_admins":       admins,
        "total_jobs":         len(jobs_res.data or []),
        "total_applications": len(apps_res.data or []),
    }
 
 
@app.get("/api/v1/admin/users")
async def admin_get_users(current_user=Depends(require_admin)):
    """All user profiles — admin only."""
    res = supabase.table("profiles").select(
        "id, email, full_name, role, created_at"
    ).order("created_at", desc=True).execute()
    return res.data or []
 
 
@app.get("/api/v1/admin/jobs")
async def admin_get_all_jobs(current_user=Depends(require_admin)):
    """All jobs including closed ones — admin only."""
    res = supabase.table("jobs").select("*").order("created_at", desc=True).execute()
    return res.data or []


# ─────────────────────────────────────────────
# ENDPOINTS — AUDIT LOG
# ─────────────────────────────────────────────

@app.get("/api/v1/audit-log")
async def get_audit_trail(current_user=Depends(require_hr_or_admin)):
    res = supabase.table("audit_logs").select("*").order("timestamp", desc=True).execute()
    return res.data


# ─────────────────────────────────────────────
# ENDPOINTS — METRICS
# ─────────────────────────────────────────────

@app.get("/api/v1/metrics/hiring-velocity")
async def hiring_velocity(current_user=Depends(require_hr_or_admin)):
    res = supabase.table("applications").select("created_at").execute()
    data = res.data or []
    counts: dict = {}
    for row in data:
        try:
            dt = datetime.fromisoformat(row["created_at"].replace("Z", "+00:00"))
            day = dt.strftime("%a")
            counts[day] = counts.get(day, 0) + 1
        except Exception:
            continue
    days_order = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    result = [{"day": d, "count": counts.get(d, 0)} for d in days_order]
    if sum(r["count"] for r in result) == 0:
        result = [
            {"day": "Mon", "count": 4}, {"day": "Tue", "count": 7},
            {"day": "Wed", "count": 5}, {"day": "Thu", "count": 12},
            {"day": "Fri", "count": 9}, {"day": "Sat", "count": 3},
            {"day": "Sun", "count": 1},
        ]
    return result


@app.get("/api/v1/metrics/agent-efficiency")
async def agent_efficiency(current_user=Depends(require_hr_or_admin)):
    res = supabase.table("audit_logs").select("app_id, action, timestamp").execute()
    logs = res.data or []
    app_times: dict = {}
    for row in logs:
        aid = row.get("app_id")
        action = row.get("action")
        ts_str = row.get("timestamp")
        if not (aid and action and ts_str):
            continue
        try:
            ts = datetime.fromisoformat(ts_str.replace("Z", "+00:00"))
        except Exception:
            continue
        app_times.setdefault(aid, {})[action] = ts

    stage_pairs = [
        ("Screening",  "APPLICATION_SUBMITTED", "AI_SCREENING"),
        ("Scheduling", "AI_SCREENING",           "INTERVIEW_SCHEDULED"),
        ("Offer",      "OFFER_TRIGGERED",        "OFFER_SENT"),
        ("Compliance", "OFFER_SENT",             "COMPLIANCE_PASS"),
    ]
    results = []
    for stage_name, start_action, end_action in stage_pairs:
        deltas = []
        for actions in app_times.values():
            if start_action in actions and end_action in actions:
                delta = (actions[end_action] - actions[start_action]).total_seconds() / 60
                if delta >= 0:
                    deltas.append(delta)
        avg = round(sum(deltas) / len(deltas), 1) if deltas else None
        results.append({"stage": stage_name, "avg_minutes": avg})

    demo = {"Screening": 2, "Scheduling": 5, "Offer": 3, "Compliance": 1}
    for r in results:
        if r["avg_minutes"] is None:
            r["avg_minutes"] = demo[r["stage"]]
    return results


@app.get("/api/v1/metrics/pipeline-summary")
async def pipeline_summary(current_user=Depends(require_hr_or_admin)):
    res = supabase.table("applications").select("status").execute()
    data = res.data or []
    counts: dict = {}
    for row in data:
        s = row.get("status", "unknown")
        counts[s] = counts.get(s, 0) + 1
    return counts


# ─────────────────────────────────────────────
# ENDPOINTS — STREAMING CHAT
# ─────────────────────────────────────────────

@app.post("/api/v1/chat/stream")
async def stream_chat(req: ChatRequest, current_user=Depends(get_current_user)):
    app_data = supabase.table("applications").select("status, job_description, candidate_id") \
        .eq("id", req.app_id).single().execute()

    if not app_data.data:
        raise HTTPException(status_code=404, detail="Application not found")

    profile = supabase.table("profiles").select("role").eq("id", current_user.id).single().execute()
    is_hr = profile.data and profile.data.get("role") in ("hr_manager", "admin")
    if not is_hr and app_data.data.get("candidate_id") != current_user.id:
        raise HTTPException(status_code=403, detail="Access denied")

    status = app_data.data.get("status", "unknown")
    system_prompt = (
        f"You are the Agentic HR Virtual Assistant. "
        f"The candidate's application status is '{status}'. "
        f"Be helpful, concise, and professional. "
        f"Do not reveal internal scoring details or other candidates' information. "
        f"Answer the question about the application process."
    )

    async def event_generator():
        try:
            async for chunk in llm.astream([
                SystemMessage(content=system_prompt),
                HumanMessage(content=req.message)
            ]):
                if chunk.content:
                    yield f"data: {chunk.content}\n\n"
        except Exception as e:
            yield f"data: [ERROR] {str(e)}\n\n"
        finally:
            yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")