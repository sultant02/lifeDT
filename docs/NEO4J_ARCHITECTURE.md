## Neo4j DT Architecture — Understanding

### Core Insight
The Digital Twin system is NOT a simple time-series dashboard. It is a **Knowledge Graph** where each spreadsheet row becomes a graph triple:

```
(subject) —[predicate]→ (object)
(ich)      —[anhaben]→ (blauer Nike Pulli) @ 18:00 27.04.2026
```

### Why This Changes Everything

| Old Assumption | Reality |
|---------------|---------|
| JSON file per day | Real-time spreadsheet row insertion |
| Simple time-series | Graph database (Neo4j) with entities & edges |
| Free text entries | Controlled vocabulary (fixed ontology) |
| Static visualization | Queryable correlations across DTs |

### What a clothesDT Entry Looks Like

**Spreadsheet row:**
```
18:00 | 27.04.2026 | blauer Nike Pulli | Oberkörper | Baumwolle | dunkelblau | sportlich
```

**In Neo4j:**
```cypher
CREATE (i:Person {name: "ich", id: "user_1"})
CREATE (p:ClothingItem {
  name: "Nike Pulli",
  color: "dunkelblau",
  material: "Baumwolle",
  brand: "Nike",
  category: "Oberkörper",
  style: "sportlich",
  vocab_id: "clothes_nike_pulli_001"
})
CREATE (i)-[:WEARS {
  timestamp: datetime("2026-04-27T18:00:00"),
  dt_source: "clothesDT"
}]->(p)
```

### Controlled Vocabulary

Every DT has a fixed vocabulary. You don't type "blauer Nike Pulli" as free text — you select from:
- **Category**: Oberkörper, Unterkörper, Schuhe, Accessoire
- **Brand**: Nike, Adidas, Uniqlo, etc.
- **Color**: Hex codes mapped to names
- **Material**: Baumwolle, Polyester, Leder, etc.
- **Style**: sportlich, business, casual, elegant

**Benefit:** Every entry is normalized. You can query: "Show me all days I wore Nike + was productive" because "Nike" is the same entity every time.

### Cross-DT Queries (The Real Power)

```cypher
// What was I wearing when I had high energy?
MATCH (i:Person)-[:WEARS]->(c:ClothingItem)
MATCH (i)-[:HAS_STATE]->(e:EnergyState {level: "high"})
WHERE datetime(e.timestamp).hour = datetime(c.timestamp).hour
RETURN c.brand, c.color, count(*) as frequency
ORDER BY frequency DESC

// What do I typically smoke before deep work?
MATCH (i:Person)-[:CONSUMES]->(s:Substance)
MATCH (i)-[:HAS_STATE]->(f:FocusState {level: "deep"})
WHERE s.timestamp < f.timestamp AND duration.between(s.timestamp, f.timestamp).minutes < 30
RETURN s.name, avg(duration.between(s.timestamp, f.timestamp).minutes) as avg_minutes_before
```

### Architecture Implications

**Data Flow:**
```
User Input (form/voice/photo/sensor)
    ↓
Controlled Vocabulary Normalization
    ↓
Spreadsheet Row (structured, vocab-enforced)
    ↓
Neo4j Insert (entity extraction + relationship creation)
    ↓
Timeline Query (Cypher → aggregated visualization)
```

**Storage:**
- **Neo4j**: The graph (entities, relationships, timestamps)
- **Spreadsheets**: Human-readable view + bulk import/export
- **DT Configs**: JSON schema + vocabulary definitions

**Visualization:**
- Timeline is a **Cypher query result**, not raw data
- Each DT section = `MATCH (i)-[:{DT_RELATION}]->(entity) WHERE date(timestamp) = today`
- Patterns (pulse, wave, blocks) = aggregation functions on graph data

### Next Step

We need to build:
1. Neo4j schema per DT (node labels, relationship types, properties)
2. Controlled vocabulary system (JSON vocab files, normalization layer)
3. Real-time insertion API (spreadsheet row → Cypher INSERT)
4. Timeline queries (Cypher → React props)

This is the actual architecture. Not JSON files. Not simple charts. A living knowledge graph of your self.
