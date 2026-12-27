---
title: Kahiye, a multilingual voice assistant
summary: I built a banking prototype that handles English, Hindi and Hinglish, asks for confirmation before simulated changes and can hand the conversation to a person.
category: Applied AI
role: Independent developer
featured: 4
study: true
status: Independent prototype
tools: [LangGraph, FastAPI, LiveKit]
repository: https://github.com/GauravSRC/kahiye-au-voice-agent
demo: https://kahiye-au-voice-agent.vercel.app/
sources:
  - label: Evaluation
    url: https://github.com/GauravSRC/kahiye-au-voice-agent/blob/main/docs/evaluation.md
checked: "2026-12-27"
---
## When a question becomes an action

A caller might begin with an account question in English, switch to Hindi and ask to disable ATM access on a card. I built Kahiye to follow that shift without treating an interpretation of speech as permission to change anything. All banking records, verification codes and actions are simulated.

## One conversation across voice and text

I used React and TypeScript for the caller interface and operator desk. LiveKit carries audio and Sarvam handles speech recognition and synthesis. A finalized transcript enters the same FastAPI workflow as typed text. That lets both channels use the same verification and confirmation rules.

For general questions, I combined lexical retrieval with embeddings to find relevant material. Gemini proposes a structured intent. LangGraph then routes the turn through explicit checks for missing information, authorization and the type of request. The model has no database credentials.

## The confirmation boundary

If the caller asks for a change, the server prepares a proposal bound to that session. The caller can review the card and channel before confirming or cancelling. PostgreSQL serializes those decisions so a repeated request cannot apply the same change twice. Session changes stay separate from the original demo data.

A transfer discards pending changes. An operator can review a masked summary after accepting the handoff. The demo desk has no permanent staffing, so the interface also offers a return to the assistant.

## What the checks covered

The December 2026 development run used local PostgreSQL and lexical retrieval with live speech and model providers disabled. Of 176 development examples, 167 matched both the expected intent and route. The other nine triggered clarification, including requests with ambiguous accounts or unspecified card types.

Those examples informed development and include language variants. They cannot estimate held-out performance, voice quality or reliability with real banking traffic. Kahiye has no bank integration or compliance certification.

## Using the prototype

The hosted interface can take up to 95 seconds to wake up. Speech and model features depend on provider quotas. Use fictional details only. The [repository’s local walkthrough](https://github.com/GauravSRC/kahiye-au-voice-agent#quick-start) uses fixtures and works without provider accounts.
