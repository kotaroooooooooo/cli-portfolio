class Terminal {
  constructor() {
    this.state = {
      cwdPath: ["~"],
      history: [],
      historyIndex: -1,
      currentInput: "",
      pagerActive: false,
      lastTabInput: null,
      lastTabMatches: []
    };

    this.els = {};
    this.fs = {};

    this.commandsList = [
      "help", "ls", "cat", "less", "cd", "pwd", "whoami",
      "clear", "neofetch", "history", "echo", "date", "open"
    ];
  }

  // ==================== INIT & DOM ====================
  init() {
    this.cacheDOM();
    this.setupData();
    this.bindEvents();
    this.updatePrompt();
    this.bootSequence();
  }

  cacheDOM() {
    this.els = {
      output: document.getElementById("output"),
      termBody: document.getElementById("termBody"),
      typedText: document.getElementById("typedText"),
      psPath: document.getElementById("psPath"),
      hiddenInput: document.getElementById("hiddenInput"),
      pagerOverlay: document.getElementById("pagerOverlay"),
      pagerContent: document.getElementById("pagerContent"),
      caret: document.getElementById("caret")
    };
  }

  // ==================== DATA & FILESYSTEM ====================
  setupData() {
    const PROFILE_TXT = `NAME:     Kotaro Yamasaki
ROLE:     Junior System Engineer
LOCATION: Cologne, Germany
E-MAIL:   mail@test.yamasaki.app
GITHUB:   github.com/kotaroooooooooo
LINKEDIN: linkedin.com/in/kotaro-yamasaki-22941b191

ABOUT ME
-----
Hey, I’m Kotaro Yamasaki. I was born in 1998 in Kumamoto, Japan, and have been interested in computers and technology since I was a child.
This enthusiasm led to my desire to turn my passion into a career and further my development in IT.
Professionally, I work in IT support. My responsibilities include, among other things, firewall administration, domain management, Azure, and the support and maintenance of IT systems, etc.
In my free time, however, I also enjoy working on things I don’t typically do at work, such as front-end development, app development, and working on other small personal projects.
`;

    const SKILLS_TXT = `INFRASTRUCTURE
------------------
Firewalls         [##############------]  intermediate
Active Directory  [########------------]  basic
VMware            [########------------]  basic

DEVOPS
--------------
Docker            [##########----------]  basic
Linux             [##########----------]  basic
Git               [####----------------]  beginner

FRONTEND
---------
HTML5             [##########----------]  basic
CSS3              [##########----------]  basic
JavaScript        [##------------------]  beginner

MOBILE
-------
Jetpack Compose   [####----------------]  beginner
Android           [####----------------]  beginner
Kotlin            [##------------------]  beginner

BACKEND
---------------------
SQL               [####----------------]  beginner
Python            [##------------------]  beginner
`;

    const CONTACT_TXT = `My Contact Information:

E-MAIL:   mailto:mail@test.yamasaki.app
GITHUB:   github.com/kotaroooooooooo
LINKEDIN: linkedin.com/in/kotaro-yamasaki-22941b191
`;

    const PROJECTS = [
      {
        name: "cli-portfolio",
        file: "cli-portfolio.txt",
        content: `cli-portfolio - Interactive CLI Portfolio

-----------------------------------

This is the page you are currently viewing! 
It is a fully interactive, terminal-style portfolio built using standard web technologies.
Features include a simulated virtual file system, command history, tab completion and a responsive design.

Stack:  HTML, CSS, Javascript
Stars:  0
Link:   https://github.com/kotaroooooooooo/cli-portfolio
`
      },
      {
        name: "Pollen24",
        file: "Pollen24.txt",
        content: `Pollen24 - Android App for pollen forecasts 
in Germany

-----------------------------------

A Free and Open Source Android App for pollen 
forecasts in Germany. It provides information 
about the current pollen situation, forecasts 
for the next days, and a pollen calendar.

Stack:  Kotlin, Jetpack Compose
Stars:  0
Link:   https://github.com/kotaroooooooooo/Pollen24
`
      }
    ];

    // Build Virtual Filesystem
    this.fs = {
      "~": {
        type: "dir",
        children: {
          "profile.txt": { type: "file", content: PROFILE_TXT },
          "skills.txt": { type: "file", content: SKILLS_TXT },
          "contact.txt": { type: "file", content: CONTACT_TXT },
          "projects": { type: "dir", children: {} }
        }
      }
    };

    PROJECTS.forEach(p => {
      this.fs["~"].children["projects"].children[p.file] = { type: "file", content: p.content };
    });
  }

  // ==================== EVENTS ====================
  bindEvents() {
    document.addEventListener("keydown", (e) => this.handleKeydown(e));

    this.els.termBody.addEventListener("click", () => this.focusInput());
    this.els.pagerOverlay.addEventListener("click", () => this.els.pagerContent.focus());
    
    document.addEventListener("click", (e) => {
      if (!this.state.pagerActive) this.focusInput();
    });

    window.addEventListener("focus", () => {
      if (this.state.pagerActive) this.focusInput();
    });
  }

  handleKeydown(e) {
    // PAGER MODE
    if (this.state.pagerActive) {
      if (e.key === "q" || e.key === "Escape") this.closePager();
      else if (e.key === "ArrowDown" || e.key === "j") this.els.pagerContent.scrollTop += 24;
      else if (e.key === "ArrowUp" || e.key === "k") this.els.pagerContent.scrollTop -= 24;
      else if (e.key === " " || e.key === "PageDown") this.els.pagerContent.scrollTop += this.els.pagerContent.clientHeight * 0.9;
      else if (e.key === "b" || e.key === "PageUp") this.els.pagerContent.scrollTop -= this.els.pagerContent.clientHeight * 0.9;
      e.preventDefault();
      return;
    }

    // TERMINAL MODE
    if (e.key === "Enter") {
      e.preventDefault();
      this.submitLine();
    } else if (e.key === "Backspace") {
      e.preventDefault();
      this.state.currentInput = this.state.currentInput.slice(0, -1);
      this.renderTyped();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (this.state.history.length > 0) {
        this.state.historyIndex = Math.max(0, this.state.historyIndex - 1);
        this.state.currentInput = this.state.history[this.state.historyIndex] || "";
        this.renderTyped();
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (this.state.history.length > 0) {
        this.state.historyIndex = Math.min(this.state.history.length, this.state.historyIndex + 1);
        this.state.currentInput = this.state.history[this.state.historyIndex] || "";
        this.renderTyped();
      }
    } else if (e.key === "Tab") {
      e.preventDefault();
      this.handleTabComplete();
    } else if (e.key === "l" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.els.output.innerHTML = "";
    } else if (e.key === "c" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      this.printRaw(`<span class="prompt-line"><span class="ps-user">kotaro</span><span class="ps-at">@</span><span class="ps-host">portfolio</span><span class="ps-colon">:</span><span class="ps-path">${this.esc(this.getPathString(this.state.cwdPath))}</span><span class="ps-dollar">$</span> ${this.esc(this.state.currentInput)}^C</span>`);
      this.state.currentInput = "";
      this.renderTyped();
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      this.state.currentInput += e.key;
      this.renderTyped();
    }
  }

  // ==================== LOGIC & HELPERS ====================
  focusInput() {
    if (this.els.hiddenInput.hasAttribute('readonly')) {
      this.els.hiddenInput.removeAttribute('readonly');
    }
    this.els.hiddenInput.focus();
    setTimeout(() => this.scrollToBottom(), 300);
  }

  renderTyped() {
    this.els.typedText.textContent = this.state.currentInput;
  }

  updatePrompt() {
    this.els.psPath.textContent = this.getPathString(this.state.cwdPath);
  }

  getPathString(path) {
    if (path.length === 1) return "~";
    return "~/" + path.slice(1).join("/");
  }

  scrollToBottom() {
    this.els.termBody.scrollTop = this.els.termBody.scrollHeight;
  }

  esc(s) {
    return s.replace(/[&<>"']/g, tag => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[tag]));
  }

  linkify(text) {
    const safeText = this.esc(text);
    const urlRegex = /(\b(https?:\/\/|mailto:|www\.|(?:github|linkedin)\.com\/)[^\s<\]\)}>]+)/gi;
    
    return safeText.replace(urlRegex, (match) => {
      let href = match;
      if (!/^https?:\/\//i.test(href) && !/^mailto:/i.test(href)) {
        href = 'https://' + href;
      }
      return `<a href="${href}" target="_blank" rel="noopener noreferrer" class="out-link">${match}</a>`;
    });
  }

  resolvePath(arg) {
    if (!arg) return this.state.cwdPath.slice();
    let parts, base;

    if (arg.startsWith("~")) {
      base = ["~"];
      parts = arg.slice(1).split("/").filter(p => p.length > 0);
    } else if (arg.startsWith("/")) {
      base = ["~"];
      parts = arg.split("/").filter(p => p.length > 0);
    } else {
      base = this.state.cwdPath.slice();
      parts = arg.split("/").filter(p => p.length > 0);
    }

    let path = base;
    for (const part of parts) {
      if (part === ".") continue;
      if (part === "..") {
        if (path.length > 1) path = path.slice(0, -1);
        continue;
      }
      path = path.concat([part]);
    }
    return path;
  }

  getNodeAt(targetPath) {
    let node = this.fs["~"];
    for (let i = 1; i < targetPath.length; i++) {
      if (!node.children || !node.children[targetPath[i]]) return null;
      node = node.children[targetPath[i]];
    }
    return node;
  }

  // ==================== OUTPUT ====================
  printRaw(html) {
    this.els.output.insertAdjacentHTML('beforeend', `<div class="line">${html}</div>`);
    this.scrollToBottom();
  }

  printText(text, cls) {
    const div = document.createElement("div");
    div.className = "line" + (cls ? " " + cls : "");
    div.textContent = text;
    this.els.output.appendChild(div);
    this.scrollToBottom();
  }

  printEchoedPrompt(cmd) {
    const div = document.createElement("div");
    div.className = "line prompt-line";
    div.innerHTML = `<span class="ps-user">kotaro</span><span class="ps-at">@</span><span class="ps-host">portfolio</span><span class="ps-colon">:</span><span class="ps-path">${this.esc(this.getPathString(this.state.cwdPath))}</span><span class="ps-dollar">$</span> ${this.esc(cmd)}`;
    this.els.output.appendChild(div);
  }

  // ==================== COMMANDS ====================
  runCommand(raw) {
    const trimmed = raw.trim();
    if (trimmed.length === 0) return;

    this.state.history.push(trimmed);
    this.state.historyIndex = this.state.history.length;

    const parts = trimmed.split(/\s+/);
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    switch (cmd) {
      case "help": this.cmdHelp(); break;
      case "ls": this.cmdLs(args); break;
      case "cat": this.cmdCat(args); break;
      case "less": case "more": this.cmdLess(args); break;
      case "cd": this.cmdCd(args); break;
      case "pwd": this.cmdPwd(); break;
      case "whoami": this.cmdWhoami(); break;
      case "clear": this.els.output.innerHTML = ""; break;
      case "neofetch": this.cmdNeofetch(); break;
      case "history": this.cmdHistory(); break;
      case "echo": this.cmdEcho(args); break;
      case "date": this.cmdDate(); break;
      case "open": this.cmdOpen(args); break;
      case "sudo":
        this.printRaw(`<span class="out-error">guest is not in the sudoers file. This incident will be reported.</span>`);
        break;
      case "exit": case "logout":
        this.printText("logout");
        this.printText("(there is no escape from the portfolio)");
        break;
      default:
        this.printRaw(`bash: ${this.esc(cmd)}: <span class="out-error">command not found</span>`);
        this.printText(`Type 'help' to see available commands.`);
    }
  }

  submitLine() {
    const cmdStr = this.state.currentInput;
    this.printEchoedPrompt(cmdStr);
    this.state.currentInput = "";
    this.renderTyped();
    if (cmdStr.trim().length > 0) {
      this.runCommand(cmdStr);
    }
    this.scrollToBottom();
  }

  // --- Command Implementations ---
  cmdHelp() {
    this.printText("");
    this.printText("Available commands:");
    this.printText("");
    this.printRaw(`<span class="out-exec">help</span>                           show this list`);
    this.printRaw(`<span class="out-exec">ls</span>          [FILE...]          list directory contents`);
    this.printRaw(`<span class="out-exec">cat</span>         [FILE...]          print file contents`);
    this.printRaw(`<span class="out-exec">less</span>        [FILE...]          display the contents of a file in a terminal`);
    this.printRaw(`<span class="out-exec">cd</span>          [DIRECTORY...]     change the working directory`);
    this.printRaw(`<span class="out-exec">pwd</span>                            print name of current/working directory`);
    this.printRaw(`<span class="out-exec">whoami</span>                         print effective user name`);
    this.printRaw(`<span class="out-exec">neofetch</span>                       show system / about info`);
    this.printRaw(`<span class="out-exec">history</span>                        GNU History Library`);
    this.printRaw(`<span class="out-exec">echo</span>                           display a line of text`);
    this.printRaw(`<span class="out-exec">date</span>                           print or set the system date and time`);
    this.printRaw(`<span class="out-exec">clear</span>                          clear the terminal screen`);
    this.printText("");
  }

  cmdLs(args) {
    let target = this.state.cwdPath;
    if (args.length > 0) {
      const argPath = this.resolvePath(args[0]);
      if (!argPath) {
        this.printRaw(`ls: cannot access '${this.esc(args[0])}': <span class="out-error">No such file or directory</span>`);
        return;
      }
      const node = this.getNodeAt(argPath);
      if (!node) {
        this.printRaw(`ls: cannot access '${this.esc(args[0])}': <span class="out-error">No such file or directory</span>`);
        return;
      }
      if (node.type === "file") {
        this.printText(args[0]);
        return;
      }
      target = argPath;
    }

    const dirNode = this.getNodeAt(target);
    const entries = Object.keys(dirNode.children).sort((a, b) => {
      const aIsDir = dirNode.children[a].type === "dir";
      const bIsDir = dirNode.children[b].type === "dir";
      if (aIsDir && !bIsDir) return -1;
      if (!aIsDir && bIsDir) return 1;
      return a.localeCompare(b);
    });

    if (entries.length === 0) {
      this.printText("(empty)");
      return;
    }

    const spans = entries.map(name => {
      const isDir = dirNode.children[name].type === "dir";
      const label = isDir ? name + "/" : name;
      const cls = isDir ? "out-dir" : "out-file";
      return `<span class="${cls}">${this.esc(label)}</span>`;
    });
    this.printRaw(`<div class="ls-grid">${spans.join("")}</div>`);
  }

  cmdCd(args) {
    if (args.length === 0) {
      this.state.cwdPath = ["~"];
      this.updatePrompt();
      return;
    }
    const target = this.resolvePath(args[0]);
    const node = this.getNodeAt(target);
    if (!node) {
      this.printRaw(`bash: cd: ${this.esc(args[0])}: <span class="out-error">No such file or directory</span>`);
      return;
    }
    if (node.type !== "dir") {
      this.printRaw(`bash: cd: ${this.esc(args[0])}: <span class="out-error">Not a directory</span>`);
      return;
    }
    this.state.cwdPath = target;
    this.updatePrompt();
  }

  cmdCat(args) {
    if (args.length === 0) {
      this.printText("cat: missing file operand");
      return;
    }
    const path = this.resolvePath(args[0]);
    const node = this.getNodeAt(path);
    if (!node) {
      this.printRaw(`cat: ${this.esc(args[0])}: <span class="out-error">No such file or directory</span>`);
      return;
    }
    if (node.type === "dir") {
      this.printRaw(`cat: ${this.esc(args[0])}: <span class="out-error">Is a directory</span>`);
      return;
    }
    this.printRaw(this.linkify(node.content.trim()));
  }

  cmdLess(args) {
    if (args.length === 0) {
      this.printText("less: missing file operand");
      return;
    }
    const path = this.resolvePath(args[0]);
    const node = this.getNodeAt(path);
    if (!node) {
      this.printRaw(`less: ${this.esc(args[0])}: <span class="out-error">No such file or directory</span>`);
      return;
    }
    if (node.type === "dir") {
      this.printRaw(`less: ${this.esc(args[0])}: <span class="out-error">Is a directory</span>`);
      return;
    }
    this.openPager(node.content);
  }

  cmdPwd() {
    this.printText("/home/kotaro" + (this.state.cwdPath.length > 1 ? "/" + this.state.cwdPath.slice(1).join("/") : ""));
  }

  cmdWhoami() {
    this.printText("kotaro");
  }

  cmdEcho(args) {
    this.printText(args.join(" "));
  }

  cmdDate() {
    this.printText(new Date().toLocaleString("en-US"));
  }

  cmdHistory() {
    if (this.state.history.length === 0) {
      this.printText("(no history yet)");
      return;
    }
    this.state.history.forEach((h, i) => {
      this.printText(`  ${i + 1}  ${h}`);
    });
  }

  cmdNeofetch() {
    const ascii = [
      "",
      "        /^\\\\               ",
      "      _(o_o)_              ",
      "       /| |\\\\             ",
      "      /_| |_\\\\            ",
      "        / \\\\              ",
      "       /___\\\\             ",
      "      /_/ \\_\\\\            "
    ];
    const info = [
      `kotaro@portfolio`,
      "-----------------",
      "OS: Human (JP Edition)",
      "Host: portfolio",
      "Kernel: portfolio",
      "Uptime: Since 1998",
      "Shell: bash 5.1.16",
      "Role: Junior System Enginner",
      "Status: Open to opportunities",
      "Contact: contact.txt"
    ];
    const lines = Math.max(ascii.length, info.length);
    let block = "";
    for (let i = 0; i < lines; i++) {
      const left = ascii[i] || "".padEnd(33, " ");
      const right = info[i] || "";
      block += left.padEnd(33, " ") + "  " + right + "\n";
    }
    this.printRaw(`<span class="out-info">${this.esc(block)}</span>`);
  }

  cmdOpen(args) {
    if (args.length === 0) {
      this.printText("open: missing argument. try: open github | linkedin | email");
      return;
    }
    const target = args[0].toLowerCase();
    const map = {
      github: "https://github.com/kotaroooooooooo",
      linkedin: "https://linkedin.com/in/kotaro-yamasaki-22941b191",
      email: "mailto:mail@test.yamasaki.app"
    };
    if (map[target]) {
      this.printText(`Opening ${target}...`);
      window.open(map[target], "_blank");
    } else {
      this.printText(`open: unknown target '${args[0]}'. try: github, linkedin, email`);
    }
  }

  // ==================== PAGER ====================
  openPager(content) {
    this.state.pagerActive = true;
    this.els.pagerContent.innerHTML = this.linkify(content);
    this.els.pagerOverlay.classList.add("active");
    this.els.pagerContent.scrollTop = 0;
    this.els.pagerContent.focus();
    this.els.caret.style.visibility = "hidden";
  }

  closePager() {
    this.state.pagerActive = false;
    this.els.pagerOverlay.classList.remove("active");
    this.els.caret.style.visibility = "visible";
    this.focusInput();
  }

  // ==================== TAB COMPLETION ====================
  handleTabComplete() {
    const lastSpaceIdx = this.state.currentInput.lastIndexOf(" ");
    const head = lastSpaceIdx === -1 ? "" : this.state.currentInput.slice(0, lastSpaceIdx + 1);
    const word = lastSpaceIdx === -1 ? this.state.currentInput : this.state.currentInput.slice(lastSpaceIdx + 1);
    const isFirstWord = lastSpaceIdx === -1;

    let candidates = [];
    let isDirCandidate = {};

    if (isFirstWord) {
      candidates = this.commandsList.filter(c => c.startsWith(word));
    } else {
      const dirNode = this.getNodeAt(this.state.cwdPath);
      if (dirNode && dirNode.children) {
        const names = Object.keys(dirNode.children);
        candidates = names.filter(n => n.startsWith(word));
        names.forEach(n => {
          isDirCandidate[n] = dirNode.children[n].type === "dir";
        });
      }
    }

    if (candidates.length === 0) return;

    if (candidates.length === 1) {
      const match = candidates[0];
      const suffix = isFirstWord ? " " : (isDirCandidate[match] ? "/" : " ");
      this.state.currentInput = head + match + suffix;
      this.renderTyped();
      this.state.lastTabInput = null;
      this.state.lastTabMatches = [];
      return;
    }

    const prefix = candidates.reduce((a, b) => {
      let i = 0;
      while (a[i] && b[i] && a[i] === b[i]) i++;
      return a.slice(0, i);
    });

    if (prefix.length > word.length) {
      this.state.currentInput = head + prefix;
      this.renderTyped();
      this.state.lastTabInput = null;
      this.state.lastTabMatches = [];
      return;
    }

    if (this.state.lastTabInput === this.state.currentInput) {
      this.printEchoedPrompt(this.state.currentInput);
      const spans = candidates.sort().map(name => {
        const cls = isFirstWord ? "out-exec" : (isDirCandidate[name] ? "out-dir" : "out-file");
        const label = (!isFirstWord && isDirCandidate[name]) ? name + "/" : name;
        return `<span class="${cls}">${this.esc(label)}</span>`;
      });
      this.printRaw(`<div class="ls-grid">${spans.join("")}</div>`);
      this.scrollToBottom();
      this.state.lastTabInput = null;
      this.state.lastTabMatches = [];
    } else {
      this.state.lastTabInput = this.state.currentInput;
      this.state.lastTabMatches = candidates;
    }
  }

  // ==================== BOOT SEQUENCE ====================
  async typeText(text, delay = 30) {
    const div = document.createElement("div");
    div.className = "line out-dim";
    this.els.output.appendChild(div);
    for (let i = 0; i < text.length; i++) {
      div.textContent += text.charAt(i);
      this.scrollToBottom();
      await new Promise(r => setTimeout(r, delay));
    }
  }

  async bootSequence() {
    const lines = [
      "    __         __                           ",
      "   / /______  / /_____ __________     __  __",
      "  / //_/ __ \\/ __/ __ `/ ___/ __ \\   / / / /",
      " / ,< / /_/ / /_/ /_/ / /  / /_/ /  / /_/ / ",
      "/_/|_|\\____/\\__/\\__,_/_/   \\____/   \\__, (_)",
      "                                   /____/   ",
      "",
      "Welcome to my Portfolio!",
      "",
      "Last login: " + new Date().toDateString() + " from 127.0.0.1",
      "",
    ];

    for (const line of lines) {
      await this.typeText(line, 20);
    }
    this.printText("Type 'help' to see available commands, or 'neofetch' for an overview.");
    this.printText("");
    this.focusInput();
  }
}

// Startet das Terminal
document.addEventListener("DOMContentLoaded", () => {
  const terminal = new Terminal();
  terminal.init();
});
