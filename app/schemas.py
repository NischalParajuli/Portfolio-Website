from datetime import date, datetime
from typing import Annotated

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    HttpUrl,
    PlainSerializer,
    StringConstraints,
    create_model,
    model_validator,
)


def text(max_length: int, min_length: int = 1):
    return Annotated[
        str,
        StringConstraints(strip_whitespace=True, min_length=min_length, max_length=max_length),
    ]


# Validated as a real http(s) URL (blocks javascript: links), stored as a plain string.
Url = Annotated[HttpUrl, Field(max_length=500), PlainSerializer(str, return_type=str)]
Tags = list[text(60)]


class Input(BaseModel):
    model_config = ConfigDict(extra="forbid")


class DateRange(Input):
    start_date: date
    end_date: date | None = None

    @model_validator(mode="after")
    def check_dates(self):
        if self.end_date and self.end_date < self.start_date:
            raise ValueError("end_date cannot be before start_date")
        return self


class ProfileIn(Input):
    full_name: text(120)
    headline: text(200)
    summary: str = ""
    email: EmailStr | None = None
    phone: text(40) | None = None
    location: text(120) | None = None
    avatar_url: Url | None = None
    resume_url: Url | None = None
    github_url: Url | None = None
    linkedin_url: Url | None = None
    website_url: Url | None = None
    highlights: list[text(300)] = []


class ExperienceIn(DateRange):
    company: text(160)
    role: text(160)
    location: text(120) | None = None
    highlights: list[text(1000)] = []
    tech_stack: Tags = []
    sort_order: int = 0


class EducationIn(DateRange):
    institution: text(200)
    degree: text(160)
    field_of_study: text(160) | None = None
    grade: text(40) | None = None
    description: str = ""
    sort_order: int = 0


class SkillIn(Input):
    name: text(80)
    category: text(80)
    sort_order: int = 0


class ProjectIn(Input):
    slug: Annotated[str, Field(max_length=120, pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$")]
    title: text(160)
    summary: text(300)
    description: str = ""
    tech_stack: Tags = []
    repo_url: Url | None = None
    live_url: Url | None = None
    image_url: Url | None = None
    featured: bool = False
    sort_order: int = 0


class CertificationIn(Input):
    name: text(200)
    issuer: text(160)
    description: str = ""
    issued_date: date | None = None
    credential_url: Url | None = None
    sort_order: int = 0


class ContactIn(Input):
    name: text(120)
    email: EmailStr
    subject: text(200) | None = None
    message: text(5000, min_length=10)


class ContactSubmit(ContactIn):
    # Honeypot: the form hides this field, so only bots fill it in.
    website: str = ""


def output_model(schema: type[BaseModel], name: str) -> type[BaseModel]:
    """Response model: same fields as the input schema plus id, without input validation."""
    plain: dict = {}
    for field_name, field in schema.model_fields.items():
        annotation = field.annotation
        if field_name.endswith("_url"):
            annotation = str | None
        elif field_name == "email":
            annotation = str | None
        default = ... if field.is_required() else field.default
        plain[field_name] = (annotation, default)
    return create_model(name, __config__=ConfigDict(from_attributes=True), id=(int, ...), **plain)


ProfileOut = output_model(ProfileIn, "ProfileOut")
ExperienceOut = output_model(ExperienceIn, "ExperienceOut")
EducationOut = output_model(EducationIn, "EducationOut")
SkillOut = output_model(SkillIn, "SkillOut")
ProjectOut = output_model(ProjectIn, "ProjectOut")
CertificationOut = output_model(CertificationIn, "CertificationOut")


class ContactOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: str
    subject: str | None
    message: str
    is_read: bool
    created_at: datetime


class PortfolioOut(BaseModel):
    profile: ProfileOut | None
    experiences: list[ExperienceOut]
    education: list[EducationOut]
    skills: list[SkillOut]
    projects: list[ProjectOut]
    certifications: list[CertificationOut]
