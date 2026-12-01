---
name: source-registry-management
description: Track consultation sources and claim-level uncertainty so T-Team recommendations remain traceable and current.
---

# Source registry

For consultations with external factual claims, maintain `.worklog/YYYYMM/<task>/phase-2-analysis/source-registry.yaml`. Use stable `SRC-NNN` identifiers across the consultation. A lightweight record is enough for a narrow task; richer records help when claims will feed several agents or a formal spec.

Record the source title or author, direct URL or internal document path, publication date when known, access date for changing material, relevant claim, and any important limitation. Classify its subject as `rapid_change`, `evolving`, or `stable` when recency matters. Mark specific vendor-reported, unaudited, or uncorroborated claims `UNVERIFIED`; this label applies to the claim, not necessarily the whole source. Do not fabricate missing dates, credibility scores, or corroboration.

Prefer primary material for product behavior and technical specifications, and independent evidence for claimed outcomes. Check time-sensitive facts near the decision date. A foundational source may support a method but cannot establish current pricing, versions, adoption, or performance. Cite `source_id` beside consequential claims and keep the registry readable enough that another reviewer can open the source and locate its support. State when evidence is thin or conflicting; a source count or weighted score is not a substitute for judgment.
