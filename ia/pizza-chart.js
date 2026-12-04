/* <pizza-chart> : self-contained interactive chart, no dependencies.
   Usage:  <script src="pizza-chart.js"></script>  <pizza-chart></pizza-chart>
   Optional attributes: theme="light|dark", view="dots|gap|md|box", sort="total|male|female|gap|name" */
(() => {
  // Copied from pizza.csv: Topping, Total, Male, Female (percentages)
  const CSV = `
Mushrooms,65,63,68
Onion,62,62,63
Ham,61,66,56
Peppers,60,63,57
Chicken,56,60,52
Pepperoni,56,66,46
Tomato,51,49,54
Bacon,49,56,43
Pineapple,42,40,44
Sweetcorn,42,38,46
Beef,36,47,26
Olives,33,33,32
Chillies,31,42,22
Jalapenos,30,39,21
Spinach,26,20,32
Pork,25,34,17
Tuna,22,23,21
Anchovies,18,21,15
Something else,11,12,10
`;
  const DATA = CSV.trim()
    .split("\n")
    .map((line) => {
      const [name, total, male, female] = line.split(",");
      return {
        name,
        total: +total,
        male: +male,
        female: +female,
        gap: +male - +female,
      };
    });
  const LABEL = { male: "Male", female: "Female", total: "Total" };
  const MAX =
    Math.ceil(
      Math.max(...DATA.flatMap((d) => [d.total, d.male, d.female])) / 10,
    ) * 10;
  const GMAX = Math.ceil(Math.max(...DATA.map((d) => Math.abs(d.gap))) / 5) * 5;

  const DARK =
    "--bg:#191919;--ink:#efefef;--ink2:#9c9c9c;--grid:#303030;--axis:#474747;--hover:#ffffff10;--male:#3987e5;--female:#d95926;color-scheme:dark";
  const CSS = `
:host{display:block;--bg:#fff;--ink:#191919;--ink2:#666;--grid:#e7e7e7;--axis:#c2c2c2;--hover:#0000000a;--male:#2a78d6;--female:#eb6834;color-scheme:light;
  font:14px/1.35 system-ui,-apple-system,"Segoe UI",sans-serif;container-type:inline-size}
@media (prefers-color-scheme:dark){:host(:not([theme=light])){${DARK}}}
:host([theme=dark]){${DARK}}
*{box-sizing:border-box}
.card{position:relative;background:var(--bg);color:var(--ink);border:1px solid var(--grid);border-radius:12px;padding:20px}
h2{margin:0;font-size:20px}
p{margin:4px 0 0;color:var(--ink2)}
.controls{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0 12px;align-items:center}
.seg{display:inline-flex;flex-wrap:wrap;border:1px solid var(--axis);border-radius:8px;overflow:hidden}
button,select{font:inherit;color:inherit;background:var(--bg);cursor:pointer}
.seg button{border:0;padding:6px 12px}
.seg button+button{border-left:1px solid var(--axis)}
.seg button[aria-pressed=true]{background:var(--ink);color:var(--bg)}
select{border:1px solid var(--axis);border-radius:8px;padding:5px 8px}
button:focus-visible,select:focus-visible,.row:focus-visible,summary:focus-visible{outline:2px solid var(--male);outline-offset:-2px}
.legend{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;min-height:30px;align-items:center}
.legend button{display:flex;align-items:center;gap:6px;border:1px solid var(--grid);border-radius:99px;padding:3px 11px}
.legend button[aria-pressed=false]{opacity:.45;text-decoration:line-through}
.key{width:10px;height:10px;border-radius:50%;background:var(--c)}
.key.total{width:3px;height:14px;border-radius:1px}
.male{--c:var(--male)} .female{--c:var(--female)} .total{--c:var(--ink)}
.row,.axis{display:grid;grid-template-columns:112px 1fr;column-gap:14px;align-items:center}
.row{border-radius:4px;height:28px}
.row:hover,.row:focus-visible{background:var(--hover)}
.name{text-align:right;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.plot{position:relative;height:100%;margin-right:30px}
.gap .plot{margin:0 30px}
.axis{height:22px;color:var(--ink2);font-size:12px;font-variant-numeric:tabular-nums}
.axis span{position:absolute;transform:translateX(-50%);white-space:nowrap}
.grid{position:absolute;top:0;bottom:0;width:1px;background:var(--grid)}
.grid.zero{background:var(--axis)}
.dot{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px var(--bg)}
.link{position:absolute;top:50%;height:2px;margin-top:-1px;background:var(--axis)}
.tick{position:absolute;top:50%;width:3px;height:16px;margin:-8px 0 0 -1.5px;background:var(--ink);box-shadow:0 0 0 1px var(--bg)}
.gapbar{position:absolute;top:7px;bottom:7px;background:var(--c)}
.gapbar.male{border-radius:0 4px 4px 0} .gapbar.female{border-radius:4px 0 0 4px}
.val{position:absolute;top:50%;transform:translateY(-50%);font-size:12px;color:var(--ink2);white-space:nowrap;font-variant-numeric:tabular-nums}
.tip{position:absolute;z-index:2;pointer-events:none;background:var(--bg);border:1px solid var(--axis);border-radius:8px;padding:8px 10px;box-shadow:0 4px 14px #0003;min-width:170px}
.tip[hidden],.sort[hidden]{display:none}
.scatter{position:relative;height:460px;margin:22px 12px 44px 40px}
.scatter .grid.h{left:0;right:0;top:auto;bottom:auto;width:auto;height:1px}
.scatter .ref{position:absolute;left:0;right:0;border-top:1px dashed var(--ink2)}
.scatter .ref b{position:absolute;right:38%;bottom:1px;font-weight:400;font-size:11px;color:var(--ink2);background:var(--bg)}
.scatter .dot{top:auto;margin:0 0 -6px -6px}
.scatter .dot::after{content:"";position:absolute;inset:-6px}
.lbl{position:absolute;font-size:11px;white-space:nowrap;pointer-events:none}
.xt,.yt,.title{position:absolute;color:var(--ink2);font-size:12px;white-space:nowrap}
.xt{top:100%;margin-top:4px;transform:translateX(-50%)} .yt{right:100%;margin-right:8px;transform:translateY(50%)}
.title.x{top:100%;margin-top:24px;left:0;right:0;text-align:center} .title.y{left:-40px;top:-22px}
.box .row{height:76px}
.whisk{position:absolute;top:26px;height:2px;margin-top:-1px;background:var(--ink2)}
.hinge{position:absolute;top:12px;height:28px;border:2px solid var(--c);border-radius:3px}
.median{position:absolute;top:12px;height:28px;width:3px;margin-left:-1.5px;background:var(--c)}
.box .dot{top:56px;width:8px;height:8px;margin:-4px 0 0 -4px;opacity:.75}
.box .dot.total{border-radius:50%}
.out{position:absolute;top:26px;width:10px;height:10px;margin:-5px 0 0 -5px;border:2px solid var(--c);border-radius:50%}
.note{font-size:12px;margin-top:10px}
.tip div{display:flex;align-items:center;gap:7px;margin-top:3px}
.tip span:last-child{margin-left:auto;font-variant-numeric:tabular-nums;font-weight:600}
.tip small{display:block;color:var(--ink2);margin-top:5px;font-size:12px}
details{margin-top:14px} summary{cursor:pointer;color:var(--ink2)}
table{width:100%;border-collapse:collapse;margin-top:8px;font-variant-numeric:tabular-nums}
th,td{padding:4px 8px;border-bottom:1px solid var(--grid);text-align:right}
th:first-child,td:first-child{text-align:left}
@container (max-width:460px){.card{padding:12px}.row,.axis{grid-template-columns:88px 1fr;column-gap:10px;font-size:12px}}
`;

  const gapText = (g) =>
    g === 0
      ? "No difference between males and females"
      : `${g > 0 ? "Males" : "Females"} ahead by ${Math.abs(g)} points`;

  // Tukey's exploratory summaries. "Something else" is not a topping, so it is left out of them.
  const TOPPINGS = DATA.filter((d) => d.name !== "Something else");
  const median = (a) => (a[(a.length - 1) >> 1] + a[a.length >> 1]) / 2; // a must be sorted
  function summary(values) {
    const a = [...values].sort((p, q) => p - q),
      half = Math.ceil(a.length / 2);
    const lo = median(a.slice(0, half)),
      hi = median(a.slice(-half)),
      fence = 1.5 * (hi - lo);
    const inside = a.filter((v) => v >= lo - fence && v <= hi + fence);
    return {
      min: a[0],
      lo,
      med: median(a),
      hi,
      max: a[a.length - 1],
      from: inside[0],
      to: inside[inside.length - 1],
      out: a.filter((v) => v < lo - fence || v > hi + fence),
    };
  }
  const signed = (v) => (v > 0 ? "+" : "") + v;

  class PizzaChart extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const pick = (attr, options) =>
        options.includes(this.getAttribute(attr))
          ? this.getAttribute(attr)
          : options[0];
      this.state = {
        view: pick("view", ["dots", "gap", "md", "box"]),
        sort: pick("sort", ["total", "male", "female", "gap", "name"]),
        show: { male: true, female: true, total: true },
      };
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `<style>${CSS}</style>
      <div class="card">
        <h2>Which pizza toppings do people choose?</h2>
        <p class="sub"></p>
        <div class="controls">
          <span class="seg" role="group" aria-label="Chart view">
            <button data-view="dots">Dot plot</button><button data-view="gap">Gender gap</button><button data-view="md">Mean–difference</button><button data-view="box">Box plots</button>
          </span>
          <label class="sort">Sort by <select>
            <option value="total">Total</option><option value="male">Male</option><option value="female">Female</option>
            <option value="gap">Gap (male → female)</option><option value="name">Name (A–Z)</option>
          </select></label>
        </div>
        <div class="legend"></div>
        <div class="chart"></div>
        <details><summary>Show data table</summary><div class="table"></div></details>
        <div class="tip" hidden></div>
      </div>`;
      const $ = (s) => root.querySelector(s);
      this.$ = $;
      $("select").value = this.state.sort;
      $("select").onchange = (e) => {
        this.state.sort = e.target.value;
        this.render();
      };
      $(".controls").onclick = (e) => {
        const view = e.target.dataset.view;
        if (view) {
          this.state.view = view;
          this.render();
        }
      };
      $(".legend").onclick = (e) => {
        const key = e.target.closest("button")?.dataset.key;
        if (!key) return;
        const show = this.state.show;
        // keep at least one series visible
        if (show[key] && Object.values(show).filter(Boolean).length === 1)
          return;
        show[key] = !show[key];
        this.render();
        $(`[data-key=${key}]`).focus();
      };
      const chart = $(".chart");
      chart.onpointermove = chart.onpointerdown = (e) => {
        const row = e.target.closest("[data-name],[data-series]");
        row ? this.tip(row, e.clientX, e.clientY) : this.hideTip();
      };
      chart.onpointerleave = () => this.hideTip();
      chart.addEventListener("focusin", (e) => {
        const r = e.target.getBoundingClientRect();
        this.tip(e.target, r.left + r.width / 2, r.bottom);
      });
      chart.addEventListener("focusout", () => this.hideTip());
      let width = 0;
      new ResizeObserver(([entry]) => {
        if (entry.contentRect.width === width) return;
        width = entry.contentRect.width;
        this.placeLabels();
      }).observe(chart);
      this.render();
    }

    sorted() {
      const key = this.state.sort;
      return [...DATA].sort(
        (a, b) =>
          // the catch-all answer always stays last
          (a.name === "Something else") - (b.name === "Something else") ||
          (key === "name" ? a.name.localeCompare(b.name) : b[key] - a[key]),
      );
    }

    render() {
      const { view, show } = this.state,
        $ = this.$,
        rows = this.sorted(),
        gap = view === "gap";
      this.hideTip();
      this.shadowRoot
        .querySelectorAll("[data-view]")
        .forEach((b) =>
          b.setAttribute("aria-pressed", b.dataset.view === view),
        );
      $(".sub").textContent = {
        dots: "Percentage of people, males and females who choose each topping.",
        gap: "Male minus female, in percentage points. Longer bars mean a bigger difference.",
        md: "Tukey mean–difference plot: overall appeal (across) against the gender gap (up).",
        box: "Tukey box plots of the 18 toppings: median, hinges, whiskers and every value.",
      }[view];
      $(".sort").hidden = view === "md" || view === "box";
      $(".legend").innerHTML =
        gap || view === "md"
          ? '<span class="key female"></span>More popular with females&emsp;<span class="key male"></span>More popular with males'
          : ["male", "female", "total"]
              .map(
                (k) =>
                  `<button data-key="${k}" aria-pressed="${show[k]}"><span class="key ${k}"></span>${LABEL[k]}</button>`,
              )
              .join("");

      const x = (v) =>
        gap ? ((v + GMAX) / (2 * GMAX)) * 100 : (v / MAX) * 100;
      const step = gap ? 10 : 20,
        ticks = [];
      for (
        let t = gap ? -Math.floor(GMAX / step) * step : 0;
        t <= (gap ? GMAX : MAX);
        t += step
      )
        ticks.push(t);
      const axis = `<div class="axis" aria-hidden="true"><div></div><div class="plot">${ticks
        .map(
          (t) =>
            `<span style="left:${x(t)}%">${gap ? (t > 0 ? "+" : "") + Math.abs(t) * Math.sign(t || 1) : t + "%"}</span>`,
        )
        .join("")}</div></div>`;
      const grid = ticks
        .map(
          (t) =>
            `<i class="grid${t === 0 ? " zero" : ""}" style="left:${x(t)}%"></i>`,
        )
        .join("");

      const marks = (d) => {
        if (gap) {
          const w = Math.abs(x(d.gap) - 50),
            side = d.gap > 0 ? "male" : "female";
          const label = (d.gap > 0 ? "+" : "") + d.gap;
          return `<i class="gapbar ${side}" style="left:${Math.min(50, x(d.gap))}%;width:${w}%"></i>
          <span class="val" style="${d.gap < 0 ? `right:calc(${100 - x(d.gap)}% + 5px)` : `left:calc(${x(d.gap)}% + 5px)`}">${label}</span>`;
        }
        const keys = ["male", "female"].filter((k) => show[k]);
        let html =
          keys.length === 2
            ? `<i class="link" style="left:${x(Math.min(d.male, d.female))}%;width:${x(Math.abs(d.gap))}%"></i>`
            : "";
        if (show.total)
          html += `<i class="tick" style="left:${x(d.total)}%"></i>`;
        html += keys
          .map((k) => `<i class="dot ${k}" style="left:${x(d[k])}%"></i>`)
          .join("");
        // direct value labels only when a single series is shown
        const only = Object.keys(show).filter((k) => show[k]);
        if (only.length === 1)
          html += `<span class="val" style="left:calc(${x(d[only[0]])}% + 10px)">${d[only[0]]}%</span>`;
        return html;
      };

      const chart = $(".chart");
      chart.className = "chart " + view;
      chart.innerHTML =
        view === "md"
          ? this.meanDifference()
          : view === "box"
            ? this.boxPlots(axis, grid, x)
            : axis +
              rows
                .map(
                  (d) => `<div class="row" tabindex="0" data-name="${d.name}"
      aria-label="${d.name}: total ${d.total}%, male ${d.male}%, female ${d.female}%">
      <div class="name">${d.name}</div><div class="plot">${grid}${marks(d)}</div></div>`,
                )
                .join("") +
              axis;
      this.placeLabels();

      $(".table").innerHTML =
        `<table><thead><tr><th>Topping</th><th>Total</th><th>Male</th><th>Female</th><th>Male − female</th></tr></thead><tbody>${rows
          .map(
            (d) =>
              `<tr><td>${d.name}</td><td>${d.total}%</td><td>${d.male}%</td><td>${d.female}%</td><td>${d.gap > 0 ? "+" : ""}${d.gap}</td></tr>`,
          )
          .join("")}</tbody></table>`;
    }

    meanDifference() {
      const x = (v) => ((v - 10) / 60) * 100,
        y = (v) => ((v + 25) / 50) * 100;
      const gaps = summary(TOPPINGS.map((d) => d.gap));
      return `<div class="scatter">
      ${[10, 20, 30, 40, 50, 60, 70].map((t) => `<i class="grid" style="left:${x(t)}%"></i><span class="xt" style="left:${x(t)}%">${t}%</span>`).join("")}
      ${[-20, -10, 0, 10, 20].map((t) => `<i class="grid h${t ? "" : " zero"}" style="bottom:${y(t)}%"></i><span class="yt" style="bottom:${y(t)}%">${signed(t)}</span>`).join("")}
      <div class="ref" style="bottom:${y(gaps.med)}%"><b>median gap ${signed(gaps.med)}</b></div>
      ${TOPPINGS.map(
        (
          d,
        ) => `<i class="dot ${d.gap > 0 ? "male" : "female"}" tabindex="0" data-name="${d.name}"
        aria-label="${d.name}: average ${(d.male + d.female) / 2}%, gap ${signed(d.gap)} points"
        style="left:${x((d.male + d.female) / 2)}%;bottom:${y(d.gap)}%"></i>`,
      ).join("")}
      ${TOPPINGS.map((d) => `<span class="lbl" data-for="${d.name}">${d.name}</span>`).join("")}
      <span class="title y">Male − female (points)</span><span class="title x">Average of male and female</span>
    </div>`;
    }

    // put each scatter label in the first free spot next to its dot; if none, the tooltip still names it
    placeLabels() {
      const plot = this.$(".scatter");
      if (!plot) return;
      const area = plot.getBoundingClientRect();
      const dots = [...plot.querySelectorAll(".dot")];
      const taken = [...dots, plot.querySelector(".ref b")].map((e) =>
        e.getBoundingClientRect(),
      );
      const hits = (a, b) =>
        a.left < b.right &&
        a.right > b.left &&
        a.top < b.bottom &&
        a.bottom > b.top;
      plot.querySelectorAll(".lbl").forEach((label) => {
        const dot = dots
          .find((e) => e.dataset.name === label.dataset.for)
          .getBoundingClientRect();
        label.style.visibility = "visible";
        const w = label.offsetWidth,
          h = label.offsetHeight;
        const cx = dot.left + dot.width / 2,
          cy = dot.top + dot.height / 2;
        const spot = [
          [dot.right + 3, cy - h / 2],
          [dot.left - w - 3, cy - h / 2],
          [cx - w / 2, dot.top - h],
          [cx - w / 2, dot.bottom],
        ]
          .map(([left, top]) => ({
            left,
            top,
            right: left + w,
            bottom: top + h,
          }))
          .find(
            (r) =>
              r.left >= area.left &&
              r.right <= area.right + 12 &&
              !taken.some((t) => hits(r, t)),
          );
        if (!spot) {
          label.style.visibility = "hidden";
          return;
        }
        taken.push(spot);
        label.style.left = spot.left - area.left + "px";
        label.style.top = spot.top - area.top + "px";
      });
    }

    boxPlots(axis, grid, x) {
      const keys = ["male", "female", "total"].filter(
        (k) => this.state.show[k],
      );
      return (
        axis +
        keys
          .map((k) => {
            const s = summary(TOPPINGS.map((d) => d[k])),
              seen = {};
            return `<div class="row ${k}" tabindex="0" data-series="${k}" aria-label="${LABEL[k]}: median ${s.med}%, hinges ${s.lo}% and ${s.hi}%, range ${s.min}% to ${s.max}%">
        <div class="name">${LABEL[k]}</div><div class="plot">${grid}
        <i class="whisk" style="left:${x(s.from)}%;width:${x(s.to - s.from)}%"></i>
        <i class="hinge" style="left:${x(s.lo)}%;width:${x(s.hi - s.lo)}%;background:var(--bg)"></i>
        <i class="median" style="left:${x(s.med)}%"></i>
        ${s.out.map((v) => `<i class="out" style="left:${x(v)}%"></i>`).join("")}
        ${TOPPINGS.map((d) => {
          const n = (seen[d[k]] = (seen[d[k]] || 0) + 1);
          return `<i class="dot ${k}" data-name="${d.name}" style="left:${x(d[k])}%;margin-top:${(n - 1) * 7 - 4}px"></i>`;
        }).join("")}
        </div></div>`;
          })
          .join("") +
        axis +
        `<p class="note">“Something else” is excluded. Whiskers reach the furthest value within 1.5 hinge-spreads of the box.</p>`
      );
    }

    tip(row, cx, cy) {
      if (row.dataset.series) {
        const k = row.dataset.series,
          s = summary(TOPPINGS.map((d) => d[k]));
        return this.showTip(
          `<strong>${LABEL[k]}</strong>${[
            ["Maximum", s.max],
            ["Upper hinge", s.hi],
            ["Median", s.med],
            ["Lower hinge", s.lo],
            ["Minimum", s.min],
          ]
            .map(([n, v]) => `<div><span>${n}</span><span>${v}%</span></div>`)
            .join("")}`,
          cx,
          cy,
        );
      }
      const d = DATA.find((r) => r.name === row.dataset.name);
      this.showTip(
        `<strong>${d.name}</strong>${["male", "female", "total"]
          .map(
            (k) =>
              `<div><span class="key ${k}"></span><span>${LABEL[k]}</span><span>${d[k]}%</span></div>`,
          )
          .join("")}<small>${gapText(d.gap)}</small>`,
        cx,
        cy,
      );
    }

    showTip(html, cx, cy) {
      const tip = this.$(".tip");
      tip.innerHTML = html;
      tip.hidden = false;
      const box = this.$(".card").getBoundingClientRect();
      let left = cx - box.left + 14,
        top = cy - box.top + 14;
      if (left + tip.offsetWidth > box.width - 4) left -= tip.offsetWidth + 28;
      if (cy + 14 + tip.offsetHeight > innerHeight)
        top -= tip.offsetHeight + 28;
      tip.style.left = Math.max(4, left) + "px";
      tip.style.top = top + "px";
    }

    hideTip() {
      this.$(".tip").hidden = true;
    }
  }
  customElements.define("pizza-chart", PizzaChart);
})();
