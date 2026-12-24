PROJECT = {"slug": "demo", "title": "Demo", "summary": "A demo project"}


def test_health(client):
    assert client.get("/health").json() == {"status": "ok"}


def test_writes_require_api_key(client):
    assert client.post("/api/v1/projects", json=PROJECT).status_code == 401
    wrong = {"X-API-Key": "wrong"}
    assert client.post("/api/v1/projects", json=PROJECT, headers=wrong).status_code == 401
    assert client.get("/api/v1/contact").status_code == 401


def test_project_lifecycle(client, admin):
    created = client.post("/api/v1/projects", json=PROJECT, headers=admin)
    assert created.status_code == 201
    url = f"/api/v1/projects/{created.json()['id']}"

    assert client.post("/api/v1/projects", json=PROJECT, headers=admin).status_code == 409

    updated = client.patch(url, json={"featured": True}, headers=admin).json()
    assert updated["featured"] is True and updated["title"] == "Demo"
    assert client.patch(url, json={"title": None}, headers=admin).status_code == 422
    bad_link = {"live_url": "javascript:alert(1)"}
    assert client.patch(url, json=bad_link, headers=admin).status_code == 422

    assert client.delete(url, headers=admin).status_code == 204
    assert client.get(url).status_code == 404


def test_date_order_is_checked_on_partial_update(client, admin):
    job = {"company": "Acme", "role": "Dev", "start_date": "2024-01-01"}
    item = client.post("/api/v1/experiences", json=job, headers=admin).json()
    url = f"/api/v1/experiences/{item['id']}"
    assert client.patch(url, json={"end_date": "2020-01-01"}, headers=admin).status_code == 422


def test_profile_and_portfolio(client, admin):
    assert client.get("/api/v1/portfolio").json()["profile"] is None
    profile = {"full_name": "Test User", "headline": "Developer"}
    assert client.put("/api/v1/profile", json=profile, headers=admin).status_code == 200
    profile["headline"] = "Engineer"
    client.put("/api/v1/profile", json=profile, headers=admin)
    assert client.get("/api/v1/portfolio").json()["profile"]["headline"] == "Engineer"


def test_contact_form(client, admin):
    message = {"name": "Visitor", "email": "visitor@example.com", "message": "Hello, nice site!"}
    assert client.post("/api/v1/contact", json=message).status_code == 201
    inbox = client.get("/api/v1/contact", headers=admin).json()
    assert inbox[0]["is_read"] is False
    read = client.patch(f"/api/v1/contact/{inbox[0]['id']}/read", headers=admin)
    assert read.json()["is_read"] is True
