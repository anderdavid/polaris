## Codegeist 2026 Challenge

Polaris was built for participe in Codegeist 2026 Challenge by Atlassian’s Teamwork

https://codegeist2026.devpost.com/?ref_feature=challenge&ref_medium=homepage-recommended-hackathons&_gl=1*1h70s2w*_gcl_au*ODUxNzI3MTAuMTc5Nzk1OTE3Ng..*_ga*MTY1MTY1NzcyMi4xNzk3OTU5MTc2*_ga_0YHJK3Y10M*czE3OTc5NTkxNzYkbzEkZzEkdDE3OTc5NTkyNzEkajI4JGwwJGgw

## Inspiration

Indie developers and freelancers developers find various problems when carrying out project, zero design, bad planification, without a product manager and no clear roadmap

## What it does

Polaris help to developers in de planning of project, with database design, Task planning and identify modules and infrastructure of application

## How we built it

Polaris used forge (React Js), Jira REST API and Confluence REST API, Rovo and agent Ai (Gemini)

## Challenges we ran into

During the development of this application, they faced several challenges from using Rovo and AgentAI through Forge; also the construction of Mermaid diagrams.

## Accomplishments that we're proud of

- I like design of UI
- use of ai agents using for identify tasks and diagrams
- the app in general

## What we learned

- AgentAi
- forge
- Rovo
- GlobalUi
- Jira REST API and Confluence REST API
- Edit videos
- Mermaid Diagrams

## What's next for polaris

- Create initial repositories in bitbucket with migrations and docker files based in diagrams of infrastructure and (ER) entity-relationship

## How deploy

- You need node and npm installed in your device
- You need a GEMINI_API_KEY
- You need Attlasian API_tOKEN

1. Set your vars of environment

export FORGE_EMAIL='andxxxxx.gmail.com'

export FORGE_API_TOKEN=ATTxxxxxxxxxxxxxxxxxxx

export FORGE_USER_VAR_GEMINI_API_KEY=AQ.xxxxxxxxxxxxxx

2. install npm packages

npm install

cd src/frame

npm install

3. Request a development environment

forge site provision

4. build app

cd src/frame

npm run build

cd ../../

forge deploy

forge install

5. Run app in dev mode

cd src/frame

npm run dev

cd ../../

forge tunnel

## Video Demo

https://youtu.be/x_-kZLZ1ub4
