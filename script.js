(() => {
  'use strict';

  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear().toString();
  }

  const projectsList = document.getElementById('projects-list');
  const statusEl = document.getElementById('agent-status');
  const agentWindow = document.getElementById('chat-window');
  const agentForm = document.getElementById('agent-form');
  const agentInput = document.getElementById('agent-input');
  const suggestionButtons = document.querySelectorAll('[data-question]');
  const autonomyLog = document.getElementById('autonomy-log');
  const autonomyStatus = document.getElementById('autonomy-status');
  const autonomyStart = document.getElementById('autonomy-start');
  const autonomyStop = document.getElementById('autonomy-stop');
  const autonomyCapital = document.getElementById('autonomy-capital');
  const autonomyPnl = document.getElementById('autonomy-pnl');
  const autonomyPosture = document.getElementById('autonomy-posture');
  const autonomyPositionsBody = document.getElementById('autonomy-positions');
  const autonomyInsights = document.getElementById('autonomy-insights');

  let projectsCache = [];
  let autonomousInvestor = null;

  if (projectsList) {
    fetch('projects.json')
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to load projects (${response.status})`);
        }
        return response.json();
      })
      .then((projects) => {
        projectsCache = Array.isArray(projects) ? projects : [];
        renderProjects(projectsCache);
        if (autonomousInvestor) {
          autonomousInvestor.setProjects(projectsCache);
        }
      })
      .catch((error) => {
        console.error(error);
        const fallback = document.createElement('p');
        fallback.className = 'projects-error';
        fallback.textContent = 'Unable to load projects right now. Please refresh the page later.';
        projectsList.appendChild(fallback);
      });
  }

  function renderProjects(projects) {
    projectsList.innerHTML = '';
    projects.forEach((project) => {
      const card = document.createElement('article');
      card.className = 'project';

      const heading = document.createElement('h3');
      const link = document.createElement('a');
      link.href = project.link;
      link.target = '_blank';
      link.rel = 'noopener';
      link.textContent = project.name;
      heading.appendChild(link);

      const description = document.createElement('p');
      description.textContent = project.description;

      const highlight = document.createElement('p');
      highlight.className = 'project-highlight';
      highlight.textContent = project.highlight;

      const tags = document.createElement('ul');
      tags.className = 'project-tags';
      (project.technologies || []).forEach((tech) => {
        const li = document.createElement('li');
        li.textContent = tech;
        tags.appendChild(li);
      });

      card.append(heading, description, highlight, tags);
      projectsList.appendChild(card);
    });
  }

  const knowledgeBase = [
    {
      id: 'background',
      keywords: ['who', 'about', 'background', 'experience', 'zachary', 'fine', 'story'],
      response:
        "Zachary is a software developer who enjoys crafting polished web experiences, automation tooling, and approachable AI experiments. He's focused on building products that feel fast, helpful, and human-friendly.",
    },
    {
      id: 'tech-stack',
      keywords: ['tech', 'stack', 'technology', 'technologies', 'tools', 'languages', 'skills'],
      response:
        'Recent projects use JavaScript, TypeScript, Python, and modern web tooling. Zachary is comfortable with FastAPI, Next.js, and data stores like PostgreSQL when the project calls for it.',
    },
    {
      id: 'ai-focus',
      keywords: ['ai', 'agent', 'artificial', 'intelligence', 'machine', 'learning', 'ml'],
      response:
        'The portfolio agent is a lightweight retrieval assistant. It combines curated knowledge about Zachary\'s background with structured project data so you can explore his work conversationally.',
    },
    {
      id: 'contact',
      keywords: ['contact', 'email', 'reach', 'connect', 'hire', 'available'],
      response:
        'You can reach Zachary at your.email@example.com or via GitHub messages. He\'s always open to learning about thoughtful collaborations.',
    },
    {
      id: 'collaboration',
      keywords: ['work', 'collaborate', 'team', 'contribute', 'help', 'open source'],
      response:
        "Zachary loves pairing with teams that value curiosity and iteration. Whether it's polishing UI details or architecting backend services, he aims to keep feedback loops short and momentum high.",
    },
  ];

  function getProjectsSummary() {
    if (!projectsCache.length) {
      return "I couldn't load the project data yet, but Zachary keeps his GitHub up to date with experiments and client work.";
    }

    const highlights = projectsCache
      .map((project) => `${project.name} — ${project.highlight}`)
      .join('\n');
    return `Here are a few highlights:\n${highlights}`;
  }

  function scoreEntry(entry, tokens, normalizedQuestion) {
    let score = 0;
    entry.keywords.forEach((keyword) => {
      if (!keyword) return;
      if (normalizedQuestion.includes(keyword)) {
        score += 3;
      } else if (tokens.includes(keyword)) {
        score += 2;
      }
    });
    return score;
  }

  function getAgentResponse(question) {
    const normalized = question.trim().toLowerCase();
    if (!normalized) {
      return "I'm ready whenever you are.";
    }

    if (/^(hi|hello|hey)\b/.test(normalized)) {
      return 'Hello! Ask me about Zachary\'s projects, skills, or how to get in touch.';
    }

    if (/thank/.test(normalized)) {
      return 'Happy to help! Let me know if there\'s anything else you want to explore.';
    }

    const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean);
    let bestMatch = { score: 0, response: '' };

    knowledgeBase.forEach((entry) => {
      const score = scoreEntry(entry, tokens, normalized);
      if (score > bestMatch.score) {
        bestMatch = { score, response: entry.response };
      }
    });

    if (/project/.test(normalized)) {
      const summary = getProjectsSummary();
      const detailRequested = /detail|more|each|every|specific/.test(normalized);
      if (detailRequested) {
        const bullets = projectsCache.length
          ? projectsCache
              .map((project) => `• ${project.name}: ${project.description}`)
              .join('\n')
          : summary;
        return `Here is a closer look at the latest work:\n${bullets}`;
      }
      return summary;
    }

    if (bestMatch.score > 0) {
      return bestMatch.response;
    }

    return "I'm still learning. Try asking about Zachary's background, the tools he uses, or what he's been building recently.";
  }

  function appendMessage(role, text) {
    if (!agentWindow) return;
    const bubble = document.createElement('div');
    bubble.className = `agent-message agent-message--${role}`;
    bubble.textContent = text;
    agentWindow.appendChild(bubble);
    agentWindow.scrollTop = agentWindow.scrollHeight;
  }

  function createAutonomousInvestor() {
    if (!autonomyLog || !autonomyStatus || !autonomyCapital || !autonomyPnl || !autonomyPosture || !autonomyPositionsBody || !autonomyInsights) {
      return null;
    }

    const currencyFormatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
    });

    const pnlFormatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2,
      signDisplay: 'always',
    });

    const percentFormatter = new Intl.NumberFormat('en-US', {
      style: 'percent',
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
      signDisplay: 'always',
    });

    const randomBetween = (min, max) => Math.random() * (max - min) + min;
    const pick = (list) => list[Math.floor(Math.random() * list.length)];

    const formatPercent = (value) => percentFormatter.format(value);

    const assets = [
      { symbol: 'AIX', name: 'AI Infrastructure Leaders', sector: 'AI infrastructure', basePrice: 94 },
      { symbol: 'AUT', name: 'Autonomy Platforms Basket', sector: 'automation tools', basePrice: 62 },
      { symbol: 'FIN', name: 'Fintech Intelligence Index', sector: 'financial analytics', basePrice: 71 },
      { symbol: 'DEV', name: 'Developer Enablement Fund', sector: 'developer platforms', basePrice: 58 },
      { symbol: 'CLM', name: 'Climate Tech Ventures', sector: 'climate tech', basePrice: 46 },
      { symbol: 'ROB', name: 'Robotics & Ops ETF', sector: 'automation tools', basePrice: 54 },
    ];

    class AutonomousInvestor {
      constructor() {
        this.isRunning = false;
        this.timer = null;
        this.interval = 6500;
        this.projects = [];
        this.initialCapital = 125000;
        this.state = {
          cash: this.initialCapital,
          positions: [],
          nav: this.initialCapital,
          baselineNav: this.initialCapital,
          dayPnl: 0,
          posture: 'Balanced',
        };
        this.market = assets.map((asset) => ({
          ...asset,
          price: parseFloat((asset.basePrice * randomBetween(0.92, 1.08)).toFixed(2)),
          previousPrice: asset.basePrice,
          momentum: 0,
        }));
        this.insights = ['Agent syncing with market telemetry and project themes.'];
      }

      setProjects(projects) {
        this.projects = Array.isArray(projects) ? projects : [];
      }

      updateStatus(message) {
        autonomyStatus.textContent = message;
      }

      addLog(title, detail) {
        const entry = document.createElement('div');
        entry.className = 'autonomy-log-entry';

        const heading = document.createElement('strong');
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        heading.textContent = `${title} • ${timestamp}`;

        const body = document.createElement('span');
        body.textContent = detail;

        entry.append(heading, body);
        autonomyLog.prepend(entry);

        while (autonomyLog.children.length > 40) {
          autonomyLog.removeChild(autonomyLog.lastChild);
        }
      }

      calculateNav() {
        const holdingsValue = this.state.positions.reduce((total, position) => {
          const price = this.getPrice(position.symbol);
          return total + price * position.quantity;
        }, 0);
        return this.state.cash + holdingsValue;
      }

      getPrice(symbol) {
        const asset = this.market.find((item) => item.symbol === symbol);
        return asset ? asset.price : 0;
      }

      determinePosture(averageMomentum) {
        if (averageMomentum > 0.02) {
          return 'Growth-oriented';
        }
        if (averageMomentum < -0.015) {
          return 'Defensive';
        }
        return 'Balanced';
      }

      pickProjectTheme() {
        if (!this.projects.length) {
          return null;
        }
        const project = pick(this.projects);
        return project ? project.highlight || project.description || project.name : null;
      }

      updateMetrics() {
        const nav = this.calculateNav();
        this.state.nav = nav;
        this.state.dayPnl = nav - this.state.baselineNav;

        autonomyCapital.textContent = currencyFormatter.format(nav);
        autonomyPnl.textContent = pnlFormatter.format(this.state.dayPnl);
        autonomyPosture.textContent = this.state.posture;
      }

      renderPositions() {
        if (!autonomyPositionsBody) {
          return;
        }

        if (!this.state.positions.length) {
          autonomyPositionsBody.innerHTML = '<tr><td colspan="5">No active trades — monitoring opportunities.</td></tr>';
          return;
        }

        autonomyPositionsBody.innerHTML = '';

        this.state.positions.forEach((position) => {
          const row = document.createElement('tr');
          const currentPrice = this.getPrice(position.symbol);
          const exposure = currentPrice * position.quantity;
          const entry = position.entry;
          const performance = entry ? (currentPrice - entry) / entry : 0;

          const cells = [
            position.symbol,
            currencyFormatter.format(exposure),
            currencyFormatter.format(entry),
            currencyFormatter.format(currentPrice),
            formatPercent(performance),
          ];

          cells.forEach((value) => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
          });

          autonomyPositionsBody.appendChild(row);
        });
      }

      renderInsights() {
        if (!autonomyInsights) {
          return;
        }
        autonomyInsights.innerHTML = '';

        if (!this.insights.length) {
          const placeholder = document.createElement('li');
          placeholder.textContent = 'Agent scanning for actionable signals.';
          autonomyInsights.appendChild(placeholder);
          return;
        }

        this.insights.slice(0, 6).forEach((insight) => {
          const item = document.createElement('li');
          item.textContent = insight;
          autonomyInsights.appendChild(item);
        });
      }

      refreshInsights(items = []) {
        items.forEach((item) => {
          if (!item) {
            return;
          }
          const existingIndex = this.insights.indexOf(item);
          if (existingIndex !== -1) {
            this.insights.splice(existingIndex, 1);
          }
          this.insights.unshift(item);
        });
        if (!this.insights.length) {
          this.insights.push('Agent scanning for actionable signals.');
        }
        this.insights = this.insights.slice(0, 6);
        this.renderInsights();
      }

      updateMarket() {
        let topMover = null;
        let strongestChange = -Infinity;
        let totalMomentum = 0;

        this.market.forEach((asset) => {
          asset.previousPrice = asset.price;
          const drift = randomBetween(-0.035, 0.04);
          const pulse = randomBetween(0.85, 1.25);
          const change = drift * pulse;
          const updatedPrice = Math.max(5, asset.price * (1 + change));
          asset.price = parseFloat(updatedPrice.toFixed(2));
          asset.change = change;
          asset.momentum = asset.momentum * 0.6 + change * 0.4;
          totalMomentum += asset.momentum;

          if (asset.momentum > strongestChange) {
            strongestChange = asset.momentum;
            topMover = asset;
          }
        });

        const averageMomentum = totalMomentum / this.market.length;
        const focusSector = topMover ? topMover.sector : 'emerging tech themes';
        const highlight = topMover
          ? `${topMover.symbol} leading momentum at ${formatPercent(topMover.momentum)} across ${focusSector}.`
          : 'Momentum signals neutral — holding baseline allocations.';

        const pulse = topMover
          ? `${topMover.symbol} printing ${formatPercent(topMover.change)} as ${focusSector} firms accelerate.`
          : 'Markets are quiet; maintaining readiness for new catalysts.';

        return {
          topMover,
          averageMomentum,
          focusSector,
          highlight,
          pulse,
        };
      }

      managePortfolio(snapshot) {
        const { topMover, averageMomentum, focusSector } = snapshot;
        this.state.posture = this.determinePosture(averageMomentum);

        const theme = this.pickProjectTheme();
        const alignedThesis = theme ? `${theme}` : `Momentum in ${focusSector}`;

        const openPosition = () => {
          if (!topMover || this.state.cash < 5000) {
            return null;
          }
          const allocation = Math.min(this.state.cash * randomBetween(0.18, 0.32), this.initialCapital * 0.25);
          const price = topMover.price;
          const quantity = Math.max(1, Math.floor(allocation / price));
          if (!quantity) {
            return null;
          }

          const cost = quantity * price;
          this.state.cash -= cost;
          const position = {
            symbol: topMover.symbol,
            quantity,
            entry: price,
            thesis: alignedThesis,
            openedAt: Date.now(),
          };
          this.state.positions.push(position);

          return {
            title: 'Deploying capital',
            detail: `Accumulated ${quantity} shares of ${topMover.symbol} at ${currencyFormatter.format(price)} aligned to ${alignedThesis}.`,
            status: 'Allocating capital to high-conviction idea...',
            insight: `Initiated exposure to ${topMover.symbol} with ${alignedThesis}.`,
          };
        };

        const closePosition = (position, reason) => {
          const price = this.getPrice(position.symbol);
          const proceeds = price * position.quantity;
          this.state.cash += proceeds;
          const entryCost = position.entry * position.quantity;
          const gain = proceeds - entryCost;
          this.state.positions = this.state.positions.filter((item) => item !== position);
          return {
            title: 'Position management',
            detail: `Closed ${position.symbol} for ${pnlFormatter.format(gain)} ${reason}.`,
            status: 'Rebalancing exposure and recycling capital...',
            insight: `Realised ${pnlFormatter.format(gain)} on ${position.symbol} while ${reason}.`,
          };
        };

        const positions = this.state.positions;
        const losingPosition = positions.find((position) => {
          const currentPrice = this.getPrice(position.symbol);
          return position.entry && (currentPrice - position.entry) / position.entry < -0.05;
        });

        if (losingPosition && Math.random() < 0.6) {
          return closePosition(losingPosition, 'curbing downside risk');
        }

        const winningPosition = positions.find((position) => {
          const currentPrice = this.getPrice(position.symbol);
          return position.entry && (currentPrice - position.entry) / position.entry > 0.07;
        });

        if (winningPosition && Math.random() < 0.4) {
          return closePosition(winningPosition, 'locking in gains');
        }

        if (Math.random() < 0.55) {
          const newTrade = openPosition();
          if (newTrade) {
            return newTrade;
          }
        }

        return {
          title: 'Strategy sync',
          detail: `Maintaining ${this.state.posture.toLowerCase()} posture. ${theme ? `Focus remains on ${theme}.` : 'Awaiting clearer confirmation before adjusting exposure.'}`,
          status: 'Monitoring catalysts and waiting for confirmation...',
          insight: theme ? `Keeping watch on ${theme} for attractive entry points.` : `Holding ${this.state.posture.toLowerCase()} stance until momentum strengthens.`,
        };
      }

      start() {
        if (this.isRunning) {
          return;
        }
        this.isRunning = true;
        this.state.baselineNav = this.calculateNav();
        this.state.dayPnl = 0;
        this.refreshInsights(['Autonomy mode engaged — syncing positions and capital.']);
        this.renderPositions();
        this.updateMetrics();
        this.addLog('Autonomy engaged', 'Background investing cycle activated. Monitoring opportunities.');
        this.updateStatus('Scanning market signals...');
        this.queueNext(1200);
      }

      stop() {
        if (!this.isRunning) {
          return;
        }
        this.isRunning = false;
        if (this.timer) {
          window.clearTimeout(this.timer);
          this.timer = null;
        }
        this.updateStatus('Paused');
        this.addLog('Autonomy paused', 'Cycle halted. Resume when ready to continue monitoring.');
      }

      queueNext(delay = this.interval) {
        if (!this.isRunning) {
          return;
        }
        if (this.timer) {
          window.clearTimeout(this.timer);
        }
        this.timer = window.setTimeout(() => this.executeCycle(), delay);
      }

      executeCycle() {
        if (!this.isRunning) {
          return;
        }

        const snapshot = this.updateMarket();
        this.updateMetrics();
        this.renderPositions();
        this.refreshInsights([snapshot.highlight]);
        this.addLog('Market pulse', snapshot.pulse);

        const decision = this.managePortfolio(snapshot);
        this.refreshInsights([decision.insight]);
        this.updateMetrics();
        this.renderPositions();
        this.updateStatus(decision.status);

        const delay = 850 + Math.random() * 650;
        window.setTimeout(() => {
          this.addLog(decision.title, decision.detail);
          this.updateStatus('Scanning market signals...');
          this.queueNext();
        }, delay);
      }
    }

    const investor = new AutonomousInvestor();
    investor.renderInsights();
    investor.renderPositions();
    investor.updateMetrics();
    return investor;
  }

  if (agentForm && agentInput) {
    agentForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const question = agentInput.value.trim();
      if (!question) {
        agentInput.focus();
        return;
      }

      appendMessage('user', question);
      agentInput.value = '';
      agentInput.focus();

      if (statusEl) {
        statusEl.textContent = 'Thinking...';
      }

      window.setTimeout(() => {
        const response = getAgentResponse(question);
        appendMessage('assistant', response);
        if (statusEl) {
          statusEl.textContent = '';
        }
      }, 320);
    });
  }

  suggestionButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const question = button.getAttribute('data-question');
      if (!question || !agentInput) {
        return;
      }
      agentInput.value = question;
      agentInput.focus();
    });
  });

  if (autonomyLog && autonomyStatus) {
    autonomousInvestor = createAutonomousInvestor();
    if (autonomousInvestor) {
      const toggleStart = () => autonomousInvestor.start();
      const toggleStop = () => autonomousInvestor.stop();

      if (autonomyStart) {
        autonomyStart.addEventListener('click', toggleStart);
      }

      if (autonomyStop) {
        autonomyStop.addEventListener('click', toggleStop);
      }

      window.setTimeout(() => {
        autonomousInvestor.start();
      }, 1000);
    }
  }
})();
