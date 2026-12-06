# FlagsDev

**Privacy first browser tools. Free, open source, and built for everyone.**

[![Website](https://img.shields.io/badge/Website-flagsdev.com-blue)](https://flagsdev.com)
[![GitHub](https://img.shields.io/badge/GitHub-Open%20Source-black?logo=github)](https://github.com/ahmad-junior/flags-dev)
[![License](https://img.shields.io/badge/License-See%20LICENSE-green)](LICENSE)

[FlagsDev](https://flagsdev.com) is an open source platform providing free,
privacy focused tools that run directly in your browser.

Our mission is to make useful digital tools accessible to everyone without
compromising privacy. Wherever possible, processing happens locally in your
browser rather than uploading your files to external servers.

**Privacy isn't a feature. It's a fundamental right.**

---

## Overview

FlagsDev is built with Next.js and modern web technologies, providing a
collection of browser powered utilities designed for everyday productivity,
file management, security, and development workflows.

Our core principles:

- **Privacy First:** Process data locally whenever possible.
- **Open Source:** Transparent development and community contributions.
- **Browser Powered:** Use modern browser capabilities to perform operations.
- **No Unnecessary Uploads:** Tools that support local processing do not
  require file uploads.
- **Free Forever:** Essential tools remain accessible without mandatory
  subscriptions or accounts.

---

## Getting Started

Follow these instructions to set up FlagsDev locally.

### Prerequisites

Before starting, make sure you have:

1. Node.js
2. pnpm (recommended package manager)
3. Git
4. A modern web browser (Chrome, Firefox, or Edge)
5. Python (optional, required for pre-commit hooks)

For installation instructions, see the
[Prerequisites Installation Guide](docs/prerequisites_installation_guide.md).

### 1. Clone the Repository

```bash
git clone https://github.com/ahmad-junior/flags-dev.git
```

Navigate to the project directory:

```bash
cd flags-dev
```

### 2. Install Dependencies

Using pnpm (recommended):

```bash
pnpm install
```

Alternatively:

```bash
npm install
```

### 3. Configure Environment Variables

Create your local environment file:

```bash
cp .env.example .env
```

Update the environment variables according to your local configuration.

Never commit private credentials, API keys, or environment files containing
secrets.

### 4. Start the Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Development Environments

FlagsDev uses separate environments to keep development, testing, and
production deployments organized.

### Environment Overview

| Environment | Branch           | Purpose             |
| :---------- | :--------------- | :------------------ |
| Development | Feature branches | Local development   |
| Staging     | `staging`        | Pre-release testing |
| Production  | `main`           | Live website        |

### Development Workflow

All new features, bug fixes, and improvements should be developed in
separate feature branches.

Create a feature branch:

```bash
git checkout -b feature/your-feature-name
```

After implementation, commit your changes:

```bash
git add .
git commit -m "feat: add your feature"
```

Push your branch:

```bash
git push origin feature/your-feature-name
```

Create a pull request targeting the `staging` branch.

### Staging Environment

The staging environment is used to test changes before they reach production.

It allows developers to:

- Validate new features.
- Test bug fixes.
- Identify UI and functionality issues.
- Verify browser compatibility.
- Check deployment behavior.
- Perform final quality checks.

To update the staging branch:

```bash
git checkout staging
git pull origin staging
```

Merge or integrate approved feature changes into staging and push:

```bash
git push origin staging
```

The staging branch should deploy to a separate staging deployment configured
in the hosting platform.

**Important:** Staging must use its own environment configuration and must
not interfere with production data or services.

### Production Environment

The `main` branch represents the stable production version of FlagsDev.

Once changes have been successfully tested and approved in staging, create a
pull request from `staging` into `main`.

After approval and merging, the production deployment is triggered through
the configured deployment workflow.

**Production deployment should only contain tested and approved changes.**

---

## Developer Setup

If you are contributing to FlagsDev, setting up pre-commit hooks is
recommended.

### Install Pre-commit

Make sure Python and pre-commit are installed.

Install the hooks:

```bash
pre-commit install
```

Pre-commit will automatically execute the configured checks before each
Git commit.

To manually run the checks:

```bash
pre-commit run --all-files
```

**Note:** Pre-commit is optional for developers who do not need local
commit hooks.

---

## Privacy & Security

Privacy is one of the fundamental principles behind FlagsDev.

We aim to minimize unnecessary data collection and external dependencies.

Our approach:

- Process supported files locally in the browser.
- Avoid unnecessary server-side file processing.
- Do not require user accounts for core tools.
- Avoid unnecessary tracking and analytics.
- Keep the project open-source and transparent.

Actual processing behavior depends on the individual tool and its
implementation. Refer to the website's privacy information for details.

---

## Project Links

- **Website:** <https://flagsdev.com>
- **GitHub:** <https://github.com/ahmad-junior/flags-dev>

---

## Support the Project

FlagsDev is built to make useful digital tools freely accessible to everyone.

Maintaining an open-source platform requires time, infrastructure, and
ongoing development.

If you find FlagsDev useful, consider supporting its development and helping
us keep the platform free and accessible.

Visit [FlagsDev](https://flagsdev.com) to learn more.

---

## License

See the [LICENSE](LICENSE) file for the licensing terms of this project.

---

**Built with a privacy first mindset. Open source by design. Free for everyone.**
