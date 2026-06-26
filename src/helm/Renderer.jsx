import React, { useMemo, useState } from 'react';
import { DynamicIcon } from 'lucide-react/dynamic';

/* ------------------------------------------------------------------ *
 * Minimal re-implementation of the dc-runtime template renderer.
 * Mirrors support.js semantics for: {{ }} interpolation, <sc-for>,
 * <sc-if>, style -> object, style-hover, on* events, data-lucide.
 * ------------------------------------------------------------------ */

// ---- value resolution (dotted paths + a few literals) -------------------
function resolve(vals, src) {
  const expr = String(src).trim();
  if (!expr) return undefined;
  if (expr === 'true') return true;
  if (expr === 'false') return false;
  if (expr === 'null') return null;
  let cur = vals;
  for (const part of expr.split('.')) {
    cur = cur == null ? undefined : cur[part];
  }
  return cur;
}

// whole-attribute `{{ x }}` returns the raw resolved value (may be fn/array);
// mixed text joins resolved strings.
function interp(raw, vals) {
  const whole = String(raw).match(/^\s*\{\{([\s\S]+?)\}\}\s*$/);
  if (whole) return resolve(vals, whole[1]);
  if (!raw.includes('{{')) return raw;
  return raw
    .split(/\{\{([\s\S]+?)\}\}/g)
    .map((s, i) => (i & 1 ? resolve(vals, s) ?? '' : s))
    .join('');
}

const kebabToCamel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());

function cssToObj(css) {
  const o = {};
  for (const decl of String(css).split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    if (!prop) continue;
    o[prop.startsWith('--') ? prop : kebabToCamel(prop)] = decl.slice(i + 1).trim();
  }
  return o;
}

const EVENT_MAP = {
  onclick: 'onClick', onchange: 'onChange', oninput: 'onChange',
  onsubmit: 'onSubmit', onkeydown: 'onKeyDown', onkeyup: 'onKeyUp',
  onmousedown: 'onMouseDown', onmouseup: 'onMouseUp',
  onmouseenter: 'onMouseEnter', onmouseleave: 'onMouseLeave',
  onfocus: 'onFocus', onblur: 'onBlur',
};

// table-family tags must be renamed before HTML parsing so that <sc-for>
// children are not foster-parented out of the table (same trick as support.js).
const RAW_WRAP = {
  table: 'sc-raw-table', tbody: 'sc-raw-tbody', thead: 'sc-raw-thead',
  tfoot: 'sc-raw-tfoot', tr: 'sc-raw-tr', td: 'sc-raw-td', th: 'sc-raw-th',
  caption: 'sc-raw-caption', select: 'sc-raw-select',
};
const RAW_UNWRAP = Object.fromEntries(Object.entries(RAW_WRAP).map(([k, v]) => [v, k]));

function encodeRawTags(html) {
  return html.replace(
    /<(\/?)(table|tbody|thead|tfoot|tr|td|th|caption|select)(?=[\s>/])/gi,
    (_, slash, tag) => '<' + slash + RAW_WRAP[tag.toLowerCase()],
  );
}

// ---- element with style-hover support -----------------------------------
function HoverEl({ tag, baseStyle, hoverStyle, ...rest }) {
  const [hov, setHov] = useState(false);
  const style = hov ? { ...baseStyle, ...hoverStyle } : baseStyle;
  return React.createElement(tag, {
    ...rest,
    style,
    onMouseEnter: () => setHov(true),
    onMouseLeave: () => setHov(false),
  });
}

// ---- recursive render ----------------------------------------------------
function renderNode(node, vals, key) {
  if (node.nodeType === Node.TEXT_NODE) {
    const txt = node.nodeValue ?? '';
    if (!txt.includes('{{')) return txt;
    const parts = txt.split(/\{\{([\s\S]+?)\}\}/g);
    return (
      <React.Fragment key={key}>
        {parts.map((p, i) => {
          if (!(i & 1)) return p;
          const v = resolve(vals, p);
          if (v === undefined || v === null || typeof v === 'boolean') return null;
          return <span key={i}>{String(v)}</span>;
        })}
      </React.Fragment>
    );
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const el = node;
  const tag = el.localName;

  if (tag === 'sc-for') {
    const list = interp(el.getAttribute('list') || '', vals);
    const asName = el.getAttribute('as') || 'item';
    const arr = Array.isArray(list) ? list : [];
    return (
      <React.Fragment key={key}>
        {arr.map((item, i) => (
          <React.Fragment key={i}>
            {renderChildren(el, { ...vals, [asName]: item, $index: i })}
          </React.Fragment>
        ))}
      </React.Fragment>
    );
  }

  if (tag === 'sc-if') {
    const v = interp(el.getAttribute('value') || '', vals);
    return v ? <React.Fragment key={key}>{renderChildren(el, vals)}</React.Fragment> : null;
  }

  // lucide icon: <i data-lucide="name" width height>
  if (el.hasAttribute('data-lucide')) {
    const name = interp(el.getAttribute('data-lucide'), vals);
    const size = parseInt(el.getAttribute('width') || '18', 10);
    return <DynamicIcon key={key} name={name} size={size} strokeWidth={1.4} />;
  }

  const realTag = RAW_UNWRAP[tag] || tag;
  const props = { key };
  let baseStyle;
  let hoverStyle;

  for (const attr of el.attributes) {
    const name = attr.name.toLowerCase();
    if (name === 'data-dc-tpl') continue;
    const raw = attr.value;

    if (name === 'style') {
      const v = interp(raw, vals);
      baseStyle = typeof v === 'string' ? cssToObj(v) : v || undefined;
      continue;
    }
    if (name.startsWith('style-')) {
      const v = interp(raw, vals);
      if (name === 'style-hover') hoverStyle = typeof v === 'string' ? cssToObj(v) : v;
      continue;
    }
    if (name === 'class') { props.className = interp(raw, vals); continue; }
    if (name === 'for') { props.htmlFor = interp(raw, vals); continue; }
    if (name.startsWith('on')) {
      props[EVENT_MAP[name] || name] = interp(raw, vals);
      continue;
    }
    props[name] = interp(raw, vals);
  }

  // ---- a11y hardening (applied centrally, doesn't touch the template) ----
  // icon-only / titled controls get an accessible name
  if (props.title && props['aria-label'] === undefined) props['aria-label'] = props.title;
  // clickable non-native elements become keyboard-operable (Enter/Space)
  const nativelyFocusable = ['button', 'a', 'input', 'select', 'textarea'].includes(realTag);
  if (typeof props.onClick === 'function' && !nativelyFocusable) {
    if (props.tabIndex === undefined) props.tabIndex = 0;
    if (props.role === undefined) props.role = 'button';
    if (props.onKeyDown === undefined) {
      const click = props.onClick;
      props.onKeyDown = (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); click(e); }
      };
    }
  }

  const children = renderChildren(el, vals);
  const kids = children.length ? children : undefined;

  if (hoverStyle) {
    return (
      <HoverEl key={key} tag={realTag} baseStyle={baseStyle || {}} hoverStyle={hoverStyle} {...stripKey(props)}>
        {kids}
      </HoverEl>
    );
  }
  return React.createElement(realTag, { ...props, style: baseStyle }, kids);
}

function stripKey(p) { const { key, ...rest } = p; return rest; }

function renderChildren(el, vals) {
  const out = [];
  let i = 0;
  for (const c of el.childNodes) {
    if (c.nodeType === Node.COMMENT_NODE) continue;
    const r = renderNode(c, vals, i++);
    if (r !== null && r !== undefined) out.push(r);
  }
  return out;
}

// ---- public component ----------------------------------------------------
export default function TemplateRenderer({ template, vals }) {
  const roots = useMemo(() => {
    const doc = new DOMParser().parseFromString(
      `<!DOCTYPE html><html><body>${encodeRawTags(template)}</body></html>`,
      'text/html',
    );
    return [...doc.body.childNodes];
  }, [template]);

  return <>{roots.map((n, i) => renderNode(n, vals, i))}</>;
}
