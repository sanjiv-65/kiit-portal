from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
import bcrypt

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'kiit-student-portal-secret-key-2024')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24

app = FastAPI(title="KIIT Student Portal API")
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    role: str
    is_premium: bool
    created_at: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse

class NoteCreate(BaseModel):
    title: str
    description: str
    subject: str
    playlist_url: Optional[str] = None

class NoteResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    subject: str
    playlist_url: Optional[str]
    created_by: str
    created_at: str

class PYQCreate(BaseModel):
    title: str
    subject: str
    year: int
    question_url: Optional[str] = None
    question_text: Optional[str] = None

class SolutionCreate(BaseModel):
    content: str

class SolutionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    pyq_id: str
    content: str
    submitted_by: str
    submitted_by_name: str
    verified: bool
    created_at: str

class PYQResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    subject: str
    year: int
    question_url: Optional[str]
    question_text: Optional[str]
    solutions: List[SolutionResponse]
    created_by: str
    created_at: str

class VideoCreate(BaseModel):
    title: str
    description: str
    url: str
    subject: str

class VideoResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    url: str
    subject: str
    created_by: str
    created_at: str

class HelpdeskCreate(BaseModel):
    title: str
    message: str

class HelpdeskResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    user_name: str
    title: str
    message: str
    status: str
    reply: Optional[str]
    created_at: str

class FacultyCreate(BaseModel):
    name: str
    email: EmailStr
    photo_url: Optional[str] = None
    department: str
    phone: Optional[str] = None

class FacultyResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    email: str
    photo_url: Optional[str]
    department: str
    phone: Optional[str]

class ClassGroupCreate(BaseModel):
    name: str
    link: str
    description: str
    section: str

class ClassGroupResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    link: str
    description: str
    section: str

class BlogCreate(BaseModel):
    title: str
    content: str

class BlogResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    content: str
    author_id: str
    author_name: str
    created_at: str

class SectionSwapCreate(BaseModel):
    current_section: str
    desired_section: str

class SectionSwapResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    user_name: str
    current_section: str
    desired_section: str
    status: str
    created_at: str

class PlacementMaterialCreate(BaseModel):
    title: str
    description: str
    file_url: str
    category: str
    is_premium: bool = False

class PlacementMaterialResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    file_url: str
    category: str
    is_premium: bool
    created_by: str
    created_at: str

class SocialLinkCreate(BaseModel):
    platform: str
    url: str
    description: str

class SocialLinkResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    platform: str
    url: str
    description: str

# ==================== HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        "user_id": user_id,
        "role": role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(user: dict = Depends(get_current_user)):
    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return user

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=TokenResponse)
async def register(data: UserCreate):
    # Validate KIIT email
    if not data.email.endswith("@kiit.ac.in"):
        raise HTTPException(status_code=400, detail="Only @kiit.ac.in emails are allowed")
    
    existing = await db.users.find_one({"email": data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": data.email,
        "name": data.name,
        "password_hash": hash_password(data.password),
        "role": "user",
        "is_premium": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.users.insert_one(user)
    
    token = create_token(user_id, "user")
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse(
            id=user_id,
            email=data.email,
            name=data.name,
            role="user",
            is_premium=False,
            created_at=user["created_at"]
        )
    )

@api_router.post("/auth/login", response_model=TokenResponse)
async def login(data: UserLogin):
    user = await db.users.find_one({"email": data.email}, {"_id": 0})
    if not user or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user["id"], user["role"])
    return TokenResponse(
        access_token=token,
        token_type="bearer",
        user=UserResponse(
            id=user["id"],
            email=user["email"],
            name=user["name"],
            role=user["role"],
            is_premium=user["is_premium"],
            created_at=user["created_at"]
        )
    )

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user: dict = Depends(get_current_user)):
    return UserResponse(
        id=user["id"],
        email=user["email"],
        name=user["name"],
        role=user["role"],
        is_premium=user["is_premium"],
        created_at=user["created_at"]
    )

# ==================== NOTES ROUTES ====================

@api_router.get("/notes", response_model=List[NoteResponse])
async def get_notes():
    notes = await db.notes.find({}, {"_id": 0}).to_list(100)
    return notes

@api_router.post("/notes", response_model=NoteResponse)
async def create_note(data: NoteCreate, user: dict = Depends(get_admin_user)):
    note = {
        "id": str(uuid.uuid4()),
        "title": data.title,
        "description": data.description,
        "subject": data.subject,
        "playlist_url": data.playlist_url,
        "created_by": user["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.notes.insert_one(note)
    return NoteResponse(**note)

@api_router.put("/notes/{note_id}", response_model=NoteResponse)
async def update_note(note_id: str, data: NoteCreate, user: dict = Depends(get_admin_user)):
    result = await db.notes.find_one_and_update(
        {"id": note_id},
        {"$set": {
            "title": data.title,
            "description": data.description,
            "subject": data.subject,
            "playlist_url": data.playlist_url
        }},
        return_document=True
    )
    if not result:
        raise HTTPException(status_code=404, detail="Note not found")
    result.pop("_id", None)
    return NoteResponse(**result)

@api_router.delete("/notes/{note_id}")
async def delete_note(note_id: str, user: dict = Depends(get_admin_user)):
    result = await db.notes.delete_one({"id": note_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"message": "Note deleted"}

# ==================== PYQS ROUTES ====================

@api_router.get("/pyqs", response_model=List[PYQResponse])
async def get_pyqs(user: dict = Depends(get_current_user)):
    pyqs = await db.pyqs.find({}, {"_id": 0}).to_list(100)
    for pyq in pyqs:
        if "solutions" not in pyq:
            pyq["solutions"] = []
    return pyqs

@api_router.post("/pyqs", response_model=PYQResponse)
async def create_pyq(data: PYQCreate, user: dict = Depends(get_admin_user)):
    pyq = {
        "id": str(uuid.uuid4()),
        "title": data.title,
        "subject": data.subject,
        "year": data.year,
        "question_url": data.question_url,
        "question_text": data.question_text,
        "solutions": [],
        "created_by": user["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.pyqs.insert_one(pyq)
    return PYQResponse(**pyq)

@api_router.post("/pyqs/{pyq_id}/solutions", response_model=SolutionResponse)
async def add_solution(pyq_id: str, data: SolutionCreate, user: dict = Depends(get_current_user)):
    pyq = await db.pyqs.find_one({"id": pyq_id})
    if not pyq:
        raise HTTPException(status_code=404, detail="PYQ not found")
    
    solution = {
        "id": str(uuid.uuid4()),
        "pyq_id": pyq_id,
        "content": data.content,
        "submitted_by": user["id"],
        "submitted_by_name": user["name"],
        "verified": False,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.pyqs.update_one(
        {"id": pyq_id},
        {"$push": {"solutions": solution}}
    )
    return SolutionResponse(**solution)

@api_router.put("/pyqs/{pyq_id}/solutions/{solution_id}/verify")
async def verify_solution(pyq_id: str, solution_id: str, user: dict = Depends(get_admin_user)):
    result = await db.pyqs.update_one(
        {"id": pyq_id, "solutions.id": solution_id},
        {"$set": {"solutions.$.verified": True}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Solution not found")
    return {"message": "Solution verified"}

@api_router.delete("/pyqs/{pyq_id}")
async def delete_pyq(pyq_id: str, user: dict = Depends(get_admin_user)):
    result = await db.pyqs.delete_one({"id": pyq_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="PYQ not found")
    return {"message": "PYQ deleted"}

# ==================== VIDEOS ROUTES ====================

@api_router.get("/videos", response_model=List[VideoResponse])
async def get_videos():
    videos = await db.videos.find({}, {"_id": 0}).to_list(100)
    return videos

@api_router.post("/videos", response_model=VideoResponse)
async def create_video(data: VideoCreate, user: dict = Depends(get_admin_user)):
    video = {
        "id": str(uuid.uuid4()),
        "title": data.title,
        "description": data.description,
        "url": data.url,
        "subject": data.subject,
        "created_by": user["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.videos.insert_one(video)
    return VideoResponse(**video)

@api_router.delete("/videos/{video_id}")
async def delete_video(video_id: str, user: dict = Depends(get_admin_user)):
    result = await db.videos.delete_one({"id": video_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Video not found")
    return {"message": "Video deleted"}

# ==================== HELPDESK ROUTES ====================

@api_router.get("/helpdesk", response_model=List[HelpdeskResponse])
async def get_helpdesk_tickets(user: dict = Depends(get_current_user)):
    if user["role"] == "admin":
        tickets = await db.helpdesk.find({}, {"_id": 0}).to_list(100)
    else:
        tickets = await db.helpdesk.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    return tickets

@api_router.post("/helpdesk", response_model=HelpdeskResponse)
async def create_ticket(data: HelpdeskCreate, user: dict = Depends(get_current_user)):
    ticket = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "user_name": user["name"],
        "title": data.title,
        "message": data.message,
        "status": "open",
        "reply": None,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.helpdesk.insert_one(ticket)
    return HelpdeskResponse(**ticket)

@api_router.put("/helpdesk/{ticket_id}/reply")
async def reply_ticket(ticket_id: str, reply: str, user: dict = Depends(get_admin_user)):
    result = await db.helpdesk.update_one(
        {"id": ticket_id},
        {"$set": {"reply": reply, "status": "resolved"}}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Ticket not found")
    return {"message": "Reply sent"}

# ==================== FACULTY ROUTES ====================

@api_router.get("/faculty", response_model=List[FacultyResponse])
async def get_faculty():
    faculty = await db.faculty.find({}, {"_id": 0}).to_list(100)
    return faculty

@api_router.post("/faculty", response_model=FacultyResponse)
async def create_faculty(data: FacultyCreate, user: dict = Depends(get_admin_user)):
    faculty = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "email": data.email,
        "photo_url": data.photo_url,
        "department": data.department,
        "phone": data.phone
    }
    await db.faculty.insert_one(faculty)
    return FacultyResponse(**faculty)

@api_router.delete("/faculty/{faculty_id}")
async def delete_faculty(faculty_id: str, user: dict = Depends(get_admin_user)):
    result = await db.faculty.delete_one({"id": faculty_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Faculty not found")
    return {"message": "Faculty deleted"}

# ==================== CLASS GROUPS ROUTES ====================

@api_router.get("/class-groups", response_model=List[ClassGroupResponse])
async def get_class_groups():
    groups = await db.class_groups.find({}, {"_id": 0}).to_list(100)
    return groups

@api_router.post("/class-groups", response_model=ClassGroupResponse)
async def create_class_group(data: ClassGroupCreate, user: dict = Depends(get_admin_user)):
    group = {
        "id": str(uuid.uuid4()),
        "name": data.name,
        "link": data.link,
        "description": data.description,
        "section": data.section
    }
    await db.class_groups.insert_one(group)
    return ClassGroupResponse(**group)

@api_router.delete("/class-groups/{group_id}")
async def delete_class_group(group_id: str, user: dict = Depends(get_admin_user)):
    result = await db.class_groups.delete_one({"id": group_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Group not found")
    return {"message": "Group deleted"}

# ==================== BLOGS ROUTES ====================

@api_router.get("/blogs", response_model=List[BlogResponse])
async def get_blogs():
    blogs = await db.blogs.find({}, {"_id": 0}).to_list(100)
    return blogs

@api_router.post("/blogs", response_model=BlogResponse)
async def create_blog(data: BlogCreate, user: dict = Depends(get_current_user)):
    blog = {
        "id": str(uuid.uuid4()),
        "title": data.title,
        "content": data.content,
        "author_id": user["id"],
        "author_name": user["name"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.blogs.insert_one(blog)
    return BlogResponse(**blog)

@api_router.delete("/blogs/{blog_id}")
async def delete_blog(blog_id: str, user: dict = Depends(get_admin_user)):
    result = await db.blogs.delete_one({"id": blog_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Blog not found")
    return {"message": "Blog deleted"}

# ==================== SECTION SWAP ROUTES ====================

@api_router.get("/section-swap", response_model=List[SectionSwapResponse])
async def get_section_swaps():
    swaps = await db.section_swaps.find({}, {"_id": 0}).to_list(100)
    return swaps

@api_router.post("/section-swap", response_model=SectionSwapResponse)
async def create_section_swap(data: SectionSwapCreate, user: dict = Depends(get_current_user)):
    swap = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "user_name": user["name"],
        "current_section": data.current_section,
        "desired_section": data.desired_section,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.section_swaps.insert_one(swap)
    return SectionSwapResponse(**swap)

@api_router.delete("/section-swap/{swap_id}")
async def delete_section_swap(swap_id: str, user: dict = Depends(get_current_user)):
    swap = await db.section_swaps.find_one({"id": swap_id})
    if not swap:
        raise HTTPException(status_code=404, detail="Swap not found")
    if swap["user_id"] != user["id"] and user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Not authorized")
    await db.section_swaps.delete_one({"id": swap_id})
    return {"message": "Swap deleted"}

# ==================== PLACEMENT ROUTES ====================

@api_router.get("/placement", response_model=List[PlacementMaterialResponse])
async def get_placement_materials(user: dict = Depends(get_current_user)):
    materials = await db.placement.find({}, {"_id": 0}).to_list(100)
    # Filter premium content for non-premium users
    if not user["is_premium"]:
        for m in materials:
            if m["is_premium"]:
                m["file_url"] = None  # Hide URL for non-premium
    return materials

@api_router.post("/placement", response_model=PlacementMaterialResponse)
async def create_placement_material(data: PlacementMaterialCreate, user: dict = Depends(get_admin_user)):
    material = {
        "id": str(uuid.uuid4()),
        "title": data.title,
        "description": data.description,
        "file_url": data.file_url,
        "category": data.category,
        "is_premium": data.is_premium,
        "created_by": user["id"],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.placement.insert_one(material)
    return PlacementMaterialResponse(**material)

@api_router.delete("/placement/{material_id}")
async def delete_placement_material(material_id: str, user: dict = Depends(get_admin_user)):
    result = await db.placement.delete_one({"id": material_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Material not found")
    return {"message": "Material deleted"}

# ==================== SOCIAL LINKS ROUTES ====================

@api_router.get("/social-links", response_model=List[SocialLinkResponse])
async def get_social_links():
    links = await db.social_links.find({}, {"_id": 0}).to_list(100)
    return links

@api_router.post("/social-links", response_model=SocialLinkResponse)
async def create_social_link(data: SocialLinkCreate, user: dict = Depends(get_admin_user)):
    link = {
        "id": str(uuid.uuid4()),
        "platform": data.platform,
        "url": data.url,
        "description": data.description
    }
    await db.social_links.insert_one(link)
    return SocialLinkResponse(**link)

@api_router.delete("/social-links/{link_id}")
async def delete_social_link(link_id: str, user: dict = Depends(get_admin_user)):
    result = await db.social_links.delete_one({"id": link_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Link not found")
    return {"message": "Link deleted"}

# ==================== ADMIN ROUTES ====================

@api_router.get("/admin/users", response_model=List[UserResponse])
async def get_all_users(user: dict = Depends(get_admin_user)):
    users = await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)
    return users

@api_router.put("/admin/users/{user_id}/premium")
async def toggle_premium(user_id: str, admin: dict = Depends(get_admin_user)):
    user = await db.users.find_one({"id": user_id})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    new_status = not user.get("is_premium", False)
    await db.users.update_one({"id": user_id}, {"$set": {"is_premium": new_status}})
    return {"message": f"Premium status set to {new_status}"}

@api_router.put("/admin/users/{user_id}/role")
async def update_role(user_id: str, role: str, admin: dict = Depends(get_admin_user)):
    if role not in ["user", "admin"]:
        raise HTTPException(status_code=400, detail="Invalid role")
    
    await db.users.update_one({"id": user_id}, {"$set": {"role": role}})
    return {"message": f"Role updated to {role}"}

@api_router.delete("/admin/users/{user_id}")
async def delete_user(user_id: str, admin: dict = Depends(get_admin_user)):
    if admin["id"] == user_id:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    result = await db.users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"message": "User deleted"}

# ==================== STATS ROUTE ====================

@api_router.get("/stats")
async def get_stats(user: dict = Depends(get_current_user)):
    notes_count = await db.notes.count_documents({})
    pyqs_count = await db.pyqs.count_documents({})
    videos_count = await db.videos.count_documents({})
    users_count = await db.users.count_documents({})
    
    return {
        "notes": notes_count,
        "pyqs": pyqs_count,
        "videos": videos_count,
        "users": users_count
    }

# Include router
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
