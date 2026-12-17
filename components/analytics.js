const POSTHOG_TOKEN = 'phc_zGbNFvbKe3BdXX7HkXBvvDrzYYDRgxFxfofvKTJuJhTS';
const POSTHOG_UI_HOST = 'https://us.posthog.com';
const PROXY_PATH = '/_t';

const STUB_METHODS = [
  'init', 'capture', 'register', 'register_once', 'register_for_session',
  'unregister', 'unregister_for_session', 'getFeatureFlag', 'getFeatureFlagResult',
  'isFeatureEnabled', 'reloadFeatureFlags', 'updateEarlyAccessFeatureEnrollment',
  'getEarlyAccessFeatures', 'on', 'onFeatureFlags', 'onSessionId', 'getSurveys',
  'getActiveMatchingSurveys', 'renderSurvey', 'canRenderSurvey', 'getNextSurveyStep',
  'identify', 'setPersonProperties', 'group', 'resetGroups',
  'setPersonPropertiesForFlags', 'resetPersonPropertiesForFlags',
  'setGroupPropertiesForFlags', 'resetGroupPropertiesForFlags', 'reset',
  'get_distinct_id', 'getGroups', 'get_session_id', 'get_session_replay_url',
  'alias', 'set_config', 'startSessionRecording', 'stopSessionRecording',
  'sessionRecordingStarted', 'captureException', 'loadToolbar', 'get_property',
  'getSessionProperty', 'createPersonProfile', 'opt_in_capturing',
  'opt_out_capturing', 'has_opted_in_capturing', 'has_opted_out_capturing',
  'clear_opt_in_out_capturing', 'debug',
];

let _enabled = false;

function isLocalDev() {
  const host = location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '';
}

function isDebugOverride() {
  try {
    if (new URLSearchParams(location.search).get('ph_debug') === '1') return true;
    return localStorage.getItem('ph_debug') === '1';
  } catch {
    return false;
  }
}

function installPostHogStub() {
  const e = (window.posthog = window.posthog || []);
  if (e.__SV) return e;
  e._i = [];
  e.init = function (token, config, name) {
    function bind(target, method) {
      const parts = method.split('.');
      if (parts.length === 2) {
        target = target[parts[0]];
        method = parts[1];
      }
      target[method] = function () {
        target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
      };
    }
    const script = document.createElement('script');
    script.type = 'text/javascript';
    script.crossOrigin = 'anonymous';
    script.async = true;
    script.src = `${config.api_host.replace('.i.posthog.com', '-assets.i.posthog.com')}/static/array.js`;
    const first = document.getElementsByTagName('script')[0];
    if (first?.parentNode) first.parentNode.insertBefore(script, first);
    else document.head.appendChild(script);

    let target = e;
    if (name !== undefined) target = e[name] = [];
    else name = 'posthog';
    target.people = target.people || [];
    for (const method of STUB_METHODS) bind(target, method);
    e._i.push([token, config, name]);
  };
  e.__SV = 1;
  return e;
}

export function initAnalytics({ theme } = {}) {
  if (_enabled) return;
  if (isLocalDev() && !isDebugOverride()) return;

  const posthog = installPostHogStub();
  posthog.init(POSTHOG_TOKEN, {
    api_host: `${location.origin}${PROXY_PATH}`,
    ui_host: POSTHOG_UI_HOST,
    defaults: '2026-08-30',
    capture_pageview: 'history_change',
    capture_pageleave: true,
    autocapture: true,
    capture_heatmaps: true,
    capture_dead_clicks: true,
    capture_performance: {
      web_vitals: true,
      network_timing: true,
    },
    session_recording: {
      maskAllInputs: false,
    },
    person_profiles: 'identified_only',
  });

  if (theme) {
    posthog.register({ theme });
  }
  if (isDebugOverride()) {
    posthog.debug(true);
  }
  _enabled = true;
}

function capture(event, properties) {
  if (!_enabled || !window.posthog) return;
  try {
    window.posthog.capture(event, properties);
  } catch {}
}

export function trackCommand({ command, args = '', rawInput, source = 'typed', recognized, suggestion = null }) {
  capture('command_executed', {
    command,
    args,
    raw_input: rawInput,
    source,
    recognized,
    suggestion,
  });
}

export function trackAutocomplete({ command, method }) {
  capture('autocomplete_used', { command, method });
}

export function trackContentOpen({ kind, name, entryMethod, index, total }) {
  capture('content_opened', {
    content_kind: kind,
    content_name: name,
    entry_method: entryMethod,
    index,
    total,
  });
}

export function trackContentClose({ kind, name, durationMs, maxScrollPct, closeMethod }) {
  capture('content_closed', {
    content_kind: kind,
    content_name: name,
    duration_ms: Math.max(0, Math.round(durationMs)),
    max_scroll_pct: Math.min(100, Math.max(0, Math.round(maxScrollPct))),
    close_method: closeMethod,
  });
}

export function trackPhotoOpen({ kind, name, startIndex, totalPhotos, trigger }) {
  capture('photo_viewer_opened', {
    content_kind: kind,
    content_name: name,
    start_index: startIndex,
    total_photos: totalPhotos,
    trigger,
  });
}

export function trackPhotoView({ kind, name, index, totalPhotos, caption }) {
  capture('photo_viewed', {
    content_kind: kind,
    content_name: name,
    photo_index: index,
    total_photos: totalPhotos,
    caption: caption || null,
  });
}

export function trackThemeChange({ fromTheme, toTheme }) {
  if (_enabled && window.posthog) {
    try {
      window.posthog.register({ theme: toTheme });
    } catch {}
  }
  capture('theme_changed', {
    from_theme: fromTheme,
    to_theme: toTheme,
  });
}

export function trackEmailCopy({ value, success, location: loc }) {
  capture('email_copied', {
    value,
    success,
    location: loc,
  });
}

export function trackOutboundLink({ href, host, label, location: loc, contentKind = null, contentName = null }) {
  capture('outbound_link_clicked', {
    href,
    host,
    label,
    location: loc,
    content_kind: contentKind,
    content_name: contentName,
  });
}

export function trackProjectExpand({ name, expanded, location: loc }) {
  capture('project_expanded', {
    project_name: name,
    expanded,
    location: loc,
  });
}

export function trackProjectsListToggle({ expanded, total }) {
  capture('projects_list_toggled', {
    expanded,
    total_projects: total,
  });
}

export function trackPromptAbandoned({ rawInput, trigger }) {
  capture('prompt_abandoned', {
    raw_input: rawInput,
    trigger,
  });
}
