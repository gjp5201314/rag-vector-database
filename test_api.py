import requests
import sys
import time

BASE = "http://localhost:8000"

# Step 1: Create collection
print("Creating collection...")
r = requests.post(f"{BASE}/api/collections", params={"name": "demo"})
print(f"  Status: {r.status_code}")
print(f"  Body: {r.text}")
if r.status_code != 200:
    print("Failed to create collection")
    sys.exit(1)

# Step 2: Upload document
print("Uploading document...")
with open("test_document.txt", "rb") as f:
    r = requests.post(
        f"{BASE}/api/collections/demo/upload",
        files={"files": ("test.txt", f, "text/plain")}
    )
print(f"  Status: {r.status_code}")
print(f"  Body: {r.text}")
if r.status_code != 200:
    print("Failed to upload")
    sys.exit(1)

time.sleep(1)

# Step 3: Query
print("Querying...")
r = requests.post(
    f"{BASE}/api/collections/demo/query",
    json={"query": "What is RAG?", "top_k": 2}
)
print(f"  Status: {r.status_code}")
if r.status_code == 200:
    data = r.json()
    print(f"  Query: {data['query']}")
    print(f"  Answer: {data['answer'][:200]}")
    print(f"  Sources: {len(data['sources'])}")
else:
    print(f"  Error: {r.text}")
    sys.exit(1)

print("\nALL TESTS PASSED!")
