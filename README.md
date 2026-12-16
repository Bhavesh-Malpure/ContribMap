# 🗺️ ContribMap — Find Your First Open Source Contribution

\<p align="center">
&#x20; \<strong>Discover. Match. Contribute. Grow.\</strong>
\</p>

\<p align="center">   A personalized platform that helps beginner developers discover meaningful open-source opportunities based on their skills and experience. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB](https://img.shields.io/badge/React-20232A?style=for-the-badge\&logo=react\&logoColor=61DAFB)" />   \<img src="[https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white](https://img.shields.io/badge/Node.js-339933?style=for-the-badge\&logo=nodedotjs\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white](https://img.shields.io/badge/Express.js-000000?style=for-the-badge\&logo=express\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge&logo=mysql&logoColor=white](https://img.shields.io/badge/MySQL-4479A1?style=for-the-badge\&logo=mysql\&logoColor=white)" />   \<img src="[https://img.shields.io/badge/GitHub_API-181717?style=for-the-badge&logo=github&logoColor=white](https://img.shields.io/badge/GitHub_API-181717?style=for-the-badge\&logo=github\&logoColor=white)" /> \</p>

---

## 🌟 About ContribMap

Getting started with open source is exciting, but finding the right first contribution can be overwhelming.

GitHub has thousands of repositories and open issues. Beginners often struggle to identify issues that match their technical skills, experience level, and interests.

**ContribMap aims to make that journey easier.**

It is a web application that discovers real, open GitHub issues, evaluates their relevance to a developer's skills, and presents personalized recommendations using a transparent matching algorithm.

Instead of manually searching through hundreds of repositories, developers can discover relevant opportunities in one place.

> **ContribMap is a personalized discovery and tracking layer for GitHub issues — not a replacement for GitHub.**

## 🎯 The Problem

Many beginner and early-stage developers want to contribute to open-source projects but face several challenges:

- **Too many choices:** Finding suitable issues among thousands of GitHub repositories is difficult.
- **Unclear difficulty:** Beginners often cannot determine whether an issue is appropriate for their experience level.
- **Skill mismatch:** Finding issues that actually require their existing technical skills takes time.
- **Scattered discovery:** Developers have to search across multiple repositories manually.
- **Lack of organization:** Keeping track of interesting issues and contribution progress becomes difficult.

### 💡 Our Solution

ContribMap simplifies this process by allowing developers to:

1. Create a profile and select their technical skills.
2. Specify their experience level.
3. Discover real open GitHub issues.
4. Receive ranked recommendations based on a personalized matching score.
5. Understand why an issue matches their profile.
6. Bookmark interesting issues and track their contribution progress.

The actual contribution takes place on GitHub through the original issue link.

---

## ✨ Key Features

| Feature               | Description                                                            |
| --------------------- | ---------------------------------------------------------------------- |
| 🔐 Authentication     | Register and securely log in to your account.                          |
| 👤 Developer Profile  | Manage your technical skills and experience level.                     |
| 🔎 Issue Discovery    | Discover real open-source issues using the GitHub REST API.            |
| 🎯 Smart Matching     | Rank issues using a transparent 0–100 matching algorithm.              |
| 📊 Match Explanation  | Understand why an issue matches your skills.                           |
| 🏷️ Search & Filters  | Filter issues by skills, beginner-friendly labels, and freshness.      |
| 🔖 Bookmarks          | Save interesting issues for later.                                     |
| 📌 Progress Tracking  | Track issues as Interested, In Progress, or Completed.                 |
| 💾 Persistent Storage | Store user information, skills, cached issues, and bookmarks in MySQL. |

---

## 🧠 How the Matching Algorithm Works

ContribMap uses a deterministic, rule-based matching algorithm to calculate how relevant an issue is to a developer.

Each issue receives a score between **0 and 100**.

| Matching Factor             |         Weight |
| --------------------------- | -------------: |
| Skill Overlap               |      50 Points |
| Difficulty Fit              |      20 Points |
| Beginner-Friendly Labels    |      20 Points |
| Freshness / Recent Activity |      10 Points |
| **Total**                   | **100 Points** |

### Example

Suppose a developer has selected:

`JavaScript, React, HTML, CSS`

An issue matches three of these four skills and has a `good first issue` label.

ContribMap evaluates the available matching signals and generates a score along with explanations such as:

- Matches 3 of your 4 selected skills.
- Contains a beginner-friendly label.
- Recently updated repository issue.

**Note:** This score is a ContribMap heuristic, not an official GitHub rating. GitHub does not provide a reliable difficulty rating for every issue, so difficulty and skill relevance are estimated using available metadata.

---

## 🏗️ System Architecture

The following diagram illustrates how the major components of ContribMap communicate.

```mermaid
flowchart TD
    U([Developer])

    subgraph Frontend["Frontend - React.js"]
        UI["User Interface"]
        AUTH["Login / Registration"]
        PROFILE["Developer Profile"]
        DISCOVER["Discover Issues"]
        SAVED["Saved Issues"]
    end

    subgraph Backend["Backend - Node.js + Express.js"]
        API["REST API Layer"]
        AUTH_S["Authentication Service"]
        PROFILE_S["Profile & Skills Service"]
        GITHUB_S["GitHub Integration Service"]
        MATCH["Matching Algorithm"]
        BOOKMARK["Bookmark & Tracking Service"]
    end

    subgraph External["External Services"]
        GITHUB["GitHub REST API"]
    end

    subgraph Database["Database - MySQL"]
        USERS[("Users")]
        SKILLS[("Skills & User Skills")]
        REPOS[("Repositories")]
        ISSUES[("Issues")]
        BOOKMARKS[("Bookmarks & Status")]
    end

    U --> UI
    UI --> AUTH
    UI --> PROFILE
    UI --> DISCOVER
    UI --> SAVED

    AUTH --> API
    PROFILE --> API
    DISCOVER --> API
    SAVED --> API

    API --> AUTH_S
    API --> PROFILE_S
    API --> GITHUB_S
    API --> BOOKMARK

    AUTH_S --> USERS
    PROFILE_S --> USERS
    PROFILE_S --> SKILLS

    GITHUB_S <--> GITHUB
    GITHUB_S --> REPOS
    GITHUB_S --> ISSUES

    GITHUB_S --> MATCH
    PROFILE_S --> MATCH
    MATCH --> API

    BOOKMARK --> BOOKMARKS
    BOOKMARK --> ISSUES

    API --> UI
```

### 🔄 Application Workflow

```mermaid
flowchart TD
    A([Start]) --> B["Register / Login"]
    B --> C["Create Developer Profile"]
    C --> D["Select Skills & Experience"]
    D --> E["Discover Open GitHub Issues"]
    E --> F["Fetch Issues Through GitHub API"]
    F --> G["Cache Issue Metadata in MySQL"]
    G --> H["Calculate Personalized Match Score"]
    H --> I["Display Ranked Issues"]
    I --> J{"Developer Action"}
    J --> K["Open Original Issue on GitHub"]
    J --> L["Bookmark Issue"]
    L --> M["Track Personal Status"]
    M --> N["Interested / In Progress / Completed"]
    N --> O([Continue Open Source Journey])
```

---

## 🛠️ Technology Stack

| Technology      | Purpose                                      |
| --------------- | -------------------------------------------- |
| React.js        | Frontend development                         |
| CSS             | Responsive user interface and styling        |
| Node.js         | Backend runtime                              |
| Express.js      | REST API development                         |
| MySQL           | Relational database                          |
| GitHub REST API | Discover public repositories and open issues |
| Git & GitHub    | Version control and collaboration            |

---

## 📂 Project Structure

```text
ContribMap/
│
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── assets/
│   │   └── index.css
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── services/
│   │   └── utils/
│   └── package.json
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── indexes.sql
│
├── .gitignore
└── README.md
```

*The database directory represents the intended database setup structure; adjust this section if the SQL scripts have not yet been added to the repository.*

---

## 🚀 Getting Started

Follow these steps to run ContribMap locally.

### 1. Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (LTS recommended)
- [npm](https://www.npmjs.com/)
- [MySQL](https://dev.mysql.com/downloads/)
- [Git](https://git-scm.com/)
- [GitHub Account](https://github.com/)

### 2. Clone the Repository

```bash
git clone https://github.com/YOUR_USERNAME/ContribMap.git

cd ContribMap
```

### 3. Install Dependencies

Install frontend dependencies:

```bash
cd client
npm install
```

Install backend dependencies:

```bash
cd ../server
npm install
```

### 4. Configure Environment Variables

Create a `.env` file inside the `server/` directory.

Example configuration (adapt variable names to the existing server configuration):

```env
PORT=5000
NODE_ENV=development

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=contribmap

JWT_SECRET=your_secure_jwt_secret

GITHUB_TOKEN=your_github_personal_access_token
```

**Important:**

- Never commit your actual `.env` file.
- Keep sensitive credentials private.
- Use a `.env.example` file with placeholder values when sharing the project.
- A GitHub token may be optional for public API requests, depending on your configuration. Authenticated requests can provide higher API rate limits.

### 5. Set Up the MySQL Database

Open MySQL Workbench or your MySQL terminal.

Create the database:

```sql
CREATE DATABASE contribmap;
```

Import the SQL scripts from the project:

```bash
mysql -u root -p contribmap < database/schema.sql

mysql -u root -p contribmap < database/seed.sql

mysql -u root -p contribmap < database/indexes.sql
```

Enter your MySQL password when prompted.

### 6. Run the Backend

```bash
cd server
npm run dev
```

The backend should start on the configured port, for example:

```text
http://localhost:5000
```

### 7. Run the Frontend

Open another terminal:

```bash
cd client
npm run dev
```

Open the local development URL displayed in your terminal (commonly `http://localhost:5173`).

**Note:** The commands above assume the respective `package.json` files define `dev` scripts. Check the available scripts in your project if the command differs.

---

## 🤝 How to Contribute

ContribMap is built for the open-source community, and contributions are welcome!

Whether you are a beginner making your first contribution or an experienced developer, you are welcome to explore the project and help improve it.

### Contribution Guidelines

**Step 1: Fork the Repository**

Click the Fork button at the top-right corner of this repository.

**Step 2: Clone Your Fork**

```bash
git clone https://github.com/YOUR_USERNAME/ContribMap.git

cd ContribMap
```

**Step 3: Create a New Branch**

Use a descriptive branch name for your contribution.

```bash
git checkout -b feature/your-feature-name
```

Examples:

```bash
git checkout -b fix/login-validation
git checkout -b feature/improve-issue-filters
git checkout -b docs/update-readme
```

**Step 4: Make Your Changes**

- Follow the existing project structure and coding style.
- Keep your changes focused on the issue you are addressing.
- Avoid introducing unnecessary dependencies.
- Do not commit passwords, API keys, or environment files.
- Test your changes before submitting them.

**Step 5: Commit Your Changes**

```bash
git add .

git commit -m "feat: describe your contribution"
```

Some suggested commit prefixes:

| Prefix      | Purpose                         |
| ----------- | ------------------------------- |
| `feat:`     | New functionality               |
| `fix:`      | Bug fixes                       |
| `docs:`     | Documentation changes           |
| `refactor:` | Code improvements               |
| `test:`     | Test additions or modifications |

**Step 6: Push Your Branch**

```bash
git push origin feature/your-feature-name
```

**Step 7: Create a Pull Request**

- Open your fork on GitHub.
- Click Compare & Pull Request.
- Provide a clear title and description.
- Explain what you changed and why.
- Reference the related issue, if applicable.
- Submit your Pull Request for review.

### 💬 Before Contributing

- Check existing issues and pull requests to avoid duplicate work.
- Discuss major changes before implementing them.
- Keep the project's technology stack and defined MVP scope intact.
- Be respectful and supportive of other contributors.

**Your first open-source contribution starts with one small step. Let's make it count!**

---

## 🧩 Challenges Addressed During Development

Building ContribMap involves solving several practical engineering challenges:

**1. Finding Relevant GitHub Issues**

GitHub has a huge number of public repositories and open issues. Retrieving useful results requires constructing appropriate search queries, applying filters, and handling pagination and API limitations.

**2. Matching Skills with Issues**

An issue does not always explicitly mention every technology required to solve it. Designing a matching algorithm that uses available issue metadata, labels, repository information, and user skills while avoiding misleading recommendations is challenging.

**3. Estimating Issue Difficulty**

GitHub does not provide a standardized difficulty score for every issue. ContribMap therefore uses available metadata and beginner-friendly labels as imperfect indicators rather than treating difficulty as a known fact.

**4. Designing a Relational Database**

Managing users, skills, repositories, issues, and bookmarks requires properly designed relationships, junction tables, foreign keys, and constraints to maintain data consistency.

**5. Integrating Frontend, Backend, and External APIs**

Ensuring that React, Express, MySQL, and the GitHub REST API communicate reliably requires careful API design, validation, error handling, and data synchronization.

**6. Maintaining Personalized Progress**

Bookmarks and personal issue statuses must remain associated with the correct user and persist across page refreshes and subsequent logins.

These challenges make ContribMap more than just an issue-search interface. It is an exercise in API integration, database design, backend architecture, algorithm development, and full-stack application engineering.

---

## 🛡️ Project Scope

ContribMap focuses on making open-source issue discovery and personal progress tracking easier.

The application does not replace GitHub or perform contributions on behalf of users.

The actual contribution workflow, including commenting, claiming issues, and submitting pull requests, remains on GitHub.

The initial version intentionally focuses on:

- Developer authentication and profiles.
- Skill-based issue discovery.
- Explainable issue matching.
- Bookmarks and personal progress tracking.

---

## 🔮 Future Improvements

Potential improvements for future versions include:

- More advanced issue relevance and filtering.
- Improved issue difficulty estimation.
- Better caching and GitHub API optimization.
- Additional supported programming languages and technologies.
- Enhanced discovery and sorting experience.
- Deployment and performance improvements.

---

## 📜 License

This project is intended to be an open-source initiative.

A formal license should be added to the repository before others reuse, distribute, or modify the code. See [Choose an open-source license](https://choosealicense.com/) to select an appropriate license.

---

## ❤️ Support the Project

If you find ContribMap useful:

- ⭐ Star this repository.
- 🍴 Fork it and explore the code.
- 🐛 Report bugs and suggest improvements.
- 🤝 Contribute through Pull Requests.
- 📢 Share it with developers interested in open source.

Every contribution, no matter how small, helps make open source more accessible.

---

\<p align="center">
&#x20; \<h3>Built By Bhavesh Malpure\</h3>
&#x20; \<strong>For Open Source Community ❤️\</strong>
\</p>

\<p align="center">
&#x20; \<em>Making the first open-source contribution easier, one issue at a time.\</em>
\</p>
