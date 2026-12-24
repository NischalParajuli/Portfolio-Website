from app import models, schemas
from app.routers.crud import crud_router

# name -> (model, input schema, output schema, ordering)
SECTIONS = {
    "experiences": (
        models.Experience,
        schemas.ExperienceIn,
        schemas.ExperienceOut,
        (models.Experience.sort_order, models.Experience.start_date.desc()),
    ),
    "education": (
        models.Education,
        schemas.EducationIn,
        schemas.EducationOut,
        (models.Education.sort_order, models.Education.start_date.desc()),
    ),
    "skills": (
        models.Skill,
        schemas.SkillIn,
        schemas.SkillOut,
        (models.Skill.sort_order, models.Skill.category, models.Skill.name),
    ),
    "projects": (
        models.Project,
        schemas.ProjectIn,
        schemas.ProjectOut,
        (models.Project.sort_order, models.Project.id.desc()),
    ),
    "certifications": (
        models.Certification,
        schemas.CertificationIn,
        schemas.CertificationOut,
        (models.Certification.sort_order, models.Certification.issued_date.desc().nulls_last()),
    ),
}

routers = [
    crud_router(
        prefix=f"/{name}",
        tag=name,
        model=model,
        schema_in=schema_in,
        schema_out=schema_out,
        order_by=order_by,
    )
    for name, (model, schema_in, schema_out, order_by) in SECTIONS.items()
]
