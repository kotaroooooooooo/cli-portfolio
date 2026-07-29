#  Customize

This repository is modular and designed for easy personalization. Below you'll find a structured guide on where and how to adapt the portfolio to your own data, style, and projects without breaking the core architecture.

> 💡 **Note for users without coding experience:**  
> You do **not** need to understand JavaScript or CSS to personalize this portfolio. You can create a fully functional website by simply editing text values, colors, and project details in the files shown below.

## Table Of Contents

- [Customize](#customize)
  - [Project structure](#project-structure)
  - [Design and Colors](#design-and-colors)
  - [Content & Data (JavaScript)](#content--data-javascript)
  - [Extend CLI Commands](#extend-cli-commands)
  - [SEO, Favicons & Social Sharing](#seo-favicons--social-sharing)
  - [Boot Sequence & UI Customizations](#boot-sequence--ui-customizations)

## Project Structure

The project is structured as follows.

```
📦 cli-portfolio
┣ 📂 assets/
┃ ┣ 📂 css/
┃ ┃ ┗ 📄 style.css          ← Colors, fonts, layout, scrollbars
┃ ┣ 📂 js/
┃ ┃ ┗ 📄 main.js            ← Terminal logic, commands, data, boot sequence
┃ ┣ 📂 fonts/
┃ ┃ ┗ 📄 UbuntuMono-Regular.ttf
┃ ┃ ┗ 📄 UbuntuMono-Bold.ttf
┃ ┣ 📂 icons/               ← Favicons & manifest
┃ ┃ ┗ 📄 favicon.ico, favicon.svg, ...
┃ ┗ 📂 images/
┃   ┗ 📄 og.png             ← Social media preview image
┣ 📄 index.html             ← Structure, meta tags, hidden input
┣ 📄 README.md
┣ 📄 LICENSE
┗ 📄 CUSTOMIZE.md           ← This file
```

## Design & Colors

All visual settings are centralized in `assets/css/style.css` using CSS custom properties:

```css
:root {
  --terminal-text-size:     16px;
  --terminal-titlebar:      #1b0000;
  --terminal-background:    #330015;
  --terminal-text:          #ffffff;
  --terminal-purple:        #c694ff;
  --terminal-green:         #8ae234;
  --terminal-cyan:          #5bc8e0;
  --terminal-red:           #ef4444;
  --terminal-dim:           #b8a6c4;
  --scrollbar-thumb:        #5e3a52;
}
```

## Content & Data

All personal content lives in `assets/js/main.js` inside the `setupData()` method.

| File/Section | What it controls |
|--------------|------------------|
| `PROFILE_TXT` | Name, role, location, contact, about me |
| `SKILLS_TXT` | Technical skills with progress bars |
| `CONTACT_TXT` | Quick contact info |
| `PROJECTS` | Projects displayed in `~/projects/` |

### Add a new project:

Inside `setupData()`, find the `PROJECTS` array and add your project:

```js
const PROJECTS = [
  {
    name: "Your Project",
    file: "your-project.txt", // Must match the filename used in ls/cat
    content: `Your Project Title

-----------------------------------

Short description of what it does, 
technologies used, and why you built it.

Stack:  ...
Stars:  0
Link:   https://github.com/yourusername/repo
`
  }
];
```

## Extend CLI Commands

Adding new terminal commands takes 3 simple steps:

1. Register the command (in `constructor()` → `this.commandsList)`:

```js
this.commandsList = ["help", "ls", "cat", "yourcommand"];
```

2. Route the command (in `runCommand()` → `switch` block):

```js
case "yourcommand": this.cmdYourCommand(args); break;
```

3. Implement the function:

```js
cmdYourCommand(args) {
  this.printText("Hello World! Your command executed successfully.");
}
```

## SEO, Favicons & Social Sharing

All meta data is located in the `<head>` of `index.html`:

- **Title & Description:** `<title>` and `<meta name="description">`.
- **Open Graph:** `og:image`, `og:title`, etc.
- **Favicons:** Replace files in `/assets/icons/` and update `<link>` paths.

**OG Image Recommendation:** 1200×630px PNG/JPG. Place it in `/assets/images/og.png` and update the `og:image` meta tag path.

## Boot Sequence & UI Customizations

- **Welcome Text & ASCII Art:** Edit the lines array inside `bootSequence()`
- **Typing Speed:** await this.typeText(line, 20); → Change the value in ms (e.g., 10 for faster, 50 for slower)
- **Pager Hint:** In `index.html` → `<div class="pager-statusbar">...</div>`
- **External Links (open command):** In `cmdOpen()` → Edit the `map` object