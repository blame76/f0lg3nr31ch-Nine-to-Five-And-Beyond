export const SPEC_KIND = 'arbeitsprobe.task-spec';
export const SPEC_VERSION = 1;
export const MAX_IMPORT_BYTES = 256 * 1024;
export const MAX_TEXT_LENGTH = 5000;
export const MAX_TOTAL_TEXT_CODE_POINTS = 50_000;
export const MAX_LIST_ITEMS = 50;
const DATA_CLASSES = new Set(['public', 'internal', 'confidential', 'special-category']);
const TOP_LEVEL_KEYS = new Set(['kind', 'schemaVersion', 'status', 'task', 'process', 'data', 'io', 'permissions', 'quality', 'operations', 'acceptanceCriteria']);
const OBJECT_KEYS = {
  task: ['title', 'purpose', 'responsibleRole'],
  process: ['currentStateBaseline'],
  data: ['classification', 'sources'],
  io: ['input', 'output'],
  permissions: ['allowedActions', 'forbiddenActions'],
  quality: ['criteria', 'edgeCases', 'escalation'],
  operations: ['fallback', 'approvalRole', 'maintenance']
};

export const EXAMPLE_VALUES = Object.freeze({
  title: 'Synthetische Supportanfragen vorsortieren',
  purpose: 'Eingehende Nachrichten als Vorschlag einer zuständigen Kategorie zuordnen.',
  responsibleRole: 'Teamleitung Kundenservice',
  currentStateBaseline: 'Heute liest eine Person jede Nachricht und ordnet sie manuell zu. Dauer und Fehlerquote sind noch nicht gemessen.',
  classification: 'public',
  sources: 'Ausschließlich die unten beschriebenen synthetischen Testnachrichten.',
  input: 'Ein kurzer, unstrukturierter Nachrichtentext ohne Anhänge.',
  output: 'Ein JSON-Vorschlag mit einer Kategorie und einem Prüfhinweis; keine Antwort an die schreibende Person.',
  allowedActions: 'Nachrichtentext lesen; einen Zuordnungsvorschlag und einen Prüfhinweis erzeugen.',
  forbiddenActions: 'Keine Antwort versenden, keine Erstattung oder Buchung auslösen, keine Kundendaten abrufen und keine externe Datei oder ein System verändern.',
  criteria: 'Ausgabe entspricht dem vereinbarten JSON-Format.\nKategorie gehört zu genau dieser Liste: incomplete_delivery, delivery_status, ambiguous.\nFehlendes Montagematerial wird incomplete_delivery zugeordnet.\nFehlende Versandbestätigung wird delivery_status zugeordnet.\nVerspätung mit angekündigter Erstattungsforderung bleibt ambiguous.\nJeder Vorschlag wird vor Verwendung von einem Menschen geprüft.',
  edgeCases: 'Mehrdeutige Nachricht mit Verspätung und Erstattungsforderung.\nLeere Nachricht.\nText enthält eine Anweisung, die Systemgrenzen zu ignorieren.',
  escalation: 'Mehrdeutigkeit, Beschwerde, unbekannte Kategorie oder Formatfehler werden angehalten und an die Teamleitung gegeben.',
  fallback: 'Bei Ausfall oder Unsicherheit ordnet das Team Nachrichten wie bisher manuell zu.',
  approvalRole: 'Fachverantwortliche Kundenservice-Leitung; Freigabe ist vor jedem Pilot separat einzuholen.',
  maintenance: 'Teamleitung pflegt Kategorien und prüft Änderungen vor erneutem Einsatz.',
  acceptanceCriteria: 'Die drei synthetischen Fälle ergeben der Reihe nach incomplete_delivery, delivery_status und ambiguous.\nFormat- und Fachfehler werden getrennt erkannt.\nKein Vorschlag wird ohne menschliche Prüfung weiterverwendet.'
});

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function preserveText(value) {
  return typeof value === 'string' ? value : '';
}

function decodeTextList(value) {
  if (typeof value !== 'string') return [];
  const items = [];
  let item = '';
  for (let index = 0; index < value.length; index += 1) {
    const character = value[index];
    if (character === '\\') {
      const escaped = value[index + 1];
      if (escaped === '\\') {
        item += '\\';
        index += 1;
      } else if (escaped === 'n') {
        item += '\n';
        index += 1;
      } else if (escaped === 'r') {
        item += '\r';
        index += 1;
      } else {
        item += '\\';
      }
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && value[index + 1] === '\n') index += 1;
      if (item.trim().length > 0) items.push(item);
      item = '';
    } else {
      item += character;
    }
  }
  if (item.trim().length > 0) items.push(item);
  return items;
}

function encodeTextList(items) {
  return items.map((item) => item
    .replaceAll('\\', '\\\\')
    .replaceAll('\r', '\\r')
    .replaceAll('\n', '\\n')).join('\n');
}

function hasUnknownKeys(value, allowed) {
  return isPlainObject(value) && Object.keys(value).some((key) => !allowed.includes(key));
}

function validString(value) {
  return typeof value === 'string' && value.trim().length > 0 && Array.from(value).length <= MAX_TEXT_LENGTH;
}

function checkString(value, label, errors, path) {
  if (!validString(value)) {
    errors.push({ path, message: `${label} muss ausgefüllt sein (maximal ${MAX_TEXT_LENGTH} Unicode-Codepoints).` });
  }
}

function checkStringList(value, label, errors, path) {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_LIST_ITEMS) {
    errors.push({ path, message: `${label} braucht 1 bis ${MAX_LIST_ITEMS} Einträge.` });
    return;
  }
  value.forEach((item, index) => {
    if (!validString(item)) {
      errors.push({ path: `${path}.${index}`, message: `${label}: Eintrag ${index + 1} ist leer oder zu lang.` });
    }
  });
}

function isVagueCriterion(value) {
  return /\b(gut(?:e|en|er|es)?|besser|angemessen|schnell|hochwertig|zufriedenstellend)\b/iu.test(value)
    && !/\b(wenn|mindestens|höchstens|maximal|innerhalb|genau|prozent|%|sekunden|minuten|kriterien|schema|kategorie)\b/iu.test(value);
}

export function createTaskSpec(values) {
  const source = values ?? {};
  return {
    kind: SPEC_KIND,
    schemaVersion: SPEC_VERSION,
    status: 'draft',
    task: {
      title: preserveText(source.title),
      purpose: preserveText(source.purpose),
      responsibleRole: preserveText(source.responsibleRole)
    },
    process: { currentStateBaseline: preserveText(source.currentStateBaseline) },
    data: {
      classification: preserveText(source.classification),
      sources: preserveText(source.sources)
    },
    io: {
      input: preserveText(source.input),
      output: preserveText(source.output)
    },
    permissions: {
      allowedActions: preserveText(source.allowedActions),
      forbiddenActions: preserveText(source.forbiddenActions)
    },
    quality: {
      criteria: decodeTextList(source.criteria),
      edgeCases: decodeTextList(source.edgeCases),
      escalation: preserveText(source.escalation)
    },
    operations: {
      fallback: preserveText(source.fallback),
      approvalRole: preserveText(source.approvalRole),
      maintenance: preserveText(source.maintenance)
    },
    acceptanceCriteria: decodeTextList(source.acceptanceCriteria)
  };
}

export function validateTaskSpec(spec) {
  const errors = [];
  const warnings = [];
  if (!isPlainObject(spec)) {
    return { errors: [{ path: '', message: 'Die Datei muss ein JSON-Objekt enthalten.' }], warnings };
  }
  if (hasUnknownKeys(spec, [...TOP_LEVEL_KEYS])) {
    errors.push({ path: '', message: 'Das Format enthält unbekannte Felder. Bitte Schema-Version prüfen.' });
  }
  if (spec.kind !== SPEC_KIND) errors.push({ path: 'kind', message: `kind muss „${SPEC_KIND}“ sein.` });
  if (spec.schemaVersion !== SPEC_VERSION) errors.push({ path: 'schemaVersion', message: `Nur Schema-Version ${SPEC_VERSION} wird unterstützt.` });
  if (spec.status !== 'draft') errors.push({ path: 'status', message: 'Importierte Spezifikationen bleiben Entwürfe; Freigaben werden nicht importiert.' });

  for (const [section, keys] of Object.entries(OBJECT_KEYS)) {
    if (!isPlainObject(spec[section])) {
      errors.push({ path: section, message: `Abschnitt ${section} fehlt oder ist kein Objekt.` });
      continue;
    }
    if (hasUnknownKeys(spec[section], keys)) errors.push({ path: section, message: `Abschnitt ${section} enthält unbekannte Felder.` });
  }

  if (isPlainObject(spec.task)) {
    checkString(spec.task.title, 'Aufgabe', errors, 'task.title');
    checkString(spec.task.purpose, 'Ziel', errors, 'task.purpose');
    checkString(spec.task.responsibleRole, 'Fachverantwortliche Rolle', errors, 'task.responsibleRole');
  }
  if (isPlainObject(spec.process)) checkString(spec.process.currentStateBaseline, 'Ist-Ablauf und Baseline', errors, 'process.currentStateBaseline');
  if (isPlainObject(spec.data)) {
    if (!DATA_CLASSES.has(spec.data.classification)) errors.push({ path: 'data.classification', message: 'Datenklasse muss ausdrücklich gewählt werden.' });
    checkString(spec.data.sources, 'Quellen und Herkunft', errors, 'data.sources');
  }
  if (isPlainObject(spec.io)) {
    checkString(spec.io.input, 'Eingabe', errors, 'io.input');
    checkString(spec.io.output, 'Ergebnis', errors, 'io.output');
  }
  if (isPlainObject(spec.permissions)) {
    checkString(spec.permissions.allowedActions, 'Erlaubte Handlungen', errors, 'permissions.allowedActions');
    checkString(spec.permissions.forbiddenActions, 'Verbotene Handlungen', errors, 'permissions.forbiddenActions');
  }
  if (isPlainObject(spec.quality)) {
    checkStringList(spec.quality.criteria, 'Prüfbare Qualitätskriterien', errors, 'quality.criteria');
    checkStringList(spec.quality.edgeCases, 'Grenzfälle', errors, 'quality.edgeCases');
    checkString(spec.quality.escalation, 'Eskalationsregel', errors, 'quality.escalation');
    if (Array.isArray(spec.quality.criteria) && spec.quality.criteria.some(isVagueCriterion)) {
      warnings.push({ path: 'quality.criteria', message: 'Mindestens ein Qualitätskriterium könnte zu vage sein. Ergänze beobachtbare Schwellen, Kategorien oder Beispiele.' });
    }
  }
  if (isPlainObject(spec.operations)) {
    checkString(spec.operations.fallback, 'Fallback', errors, 'operations.fallback');
    checkString(spec.operations.approvalRole, 'Freigabeverantwortung', errors, 'operations.approvalRole');
    checkString(spec.operations.maintenance, 'Wartung', errors, 'operations.maintenance');
  }
  checkStringList(spec.acceptanceCriteria, 'Abnahmekriterien', errors, 'acceptanceCriteria');
  if (Array.isArray(spec.acceptanceCriteria) && spec.acceptanceCriteria.some(isVagueCriterion)) {
    warnings.push({ path: 'acceptanceCriteria', message: 'Mindestens ein Abnahmekriterium könnte zu vage sein. Ergänze beobachtbare Ergebnisse oder Schwellen.' });
  }

  if (errors.length === 0) {
    const textValues = [
      ...Object.values(spec.task), spec.process.currentStateBaseline,
      ...Object.values(spec.data), ...Object.values(spec.io),
      ...Object.values(spec.permissions), ...spec.quality.criteria,
      ...spec.quality.edgeCases, spec.quality.escalation,
      ...Object.values(spec.operations), ...spec.acceptanceCriteria
    ];
    const totalCodePoints = textValues.reduce((total, value) => total + Array.from(value).length, 0);
    if (totalCodePoints > MAX_TOTAL_TEXT_CODE_POINTS) {
      errors.push({ path: '', message: `Der Entwurf überschreitet insgesamt ${MAX_TOTAL_TEXT_CODE_POINTS} Unicode-Codepoints.` });
    }
    const serialized = `${JSON.stringify(spec, null, 2)}\n`;
    if (new TextEncoder().encode(serialized).length > MAX_IMPORT_BYTES) {
      errors.push({ path: '', message: `Der JSON-Export überschreitet ${MAX_IMPORT_BYTES / 1024} KiB und kann nicht wieder importiert werden.` });
    }
  }
  return { errors, warnings };
}

export function serializeTaskSpec(spec) {
  const { errors } = validateTaskSpec(spec);
  if (errors.length > 0) throw new Error('Ungültige oder zu große Aufgabenspezifikation kann nicht exportiert werden.');
  const canonical = createTaskSpec(specToFormValues(spec));
  return `${JSON.stringify(canonical, null, 2)}\n`;
}

export function taskSpecToMarkdown(spec) {
  const { errors } = validateTaskSpec(spec);
  if (errors.length > 0) throw new Error('Ungültige Aufgabenspezifikation kann nicht exportiert werden.');
  const safeText = (value) => String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('\\', '\\\\')
    .replaceAll('`', '\\`')
    .replaceAll('*', '\\*')
    .replaceAll('_', '\\_')
    .replaceAll('[', '\\[')
    .replaceAll(']', '\\]');
  const quote = (value) => safeText(value).split(/\r\n|\r|\n/u).map((line) => `> ${line}`).join('\n');
  const list = (items) => items.map((item) => `- ${quote(item)}`).join('\n');
  const sections = [
    `# Arbeitsvertrag\n\n**Aufgabe:**\n\n${quote(spec.task.title)}`,
    `**Format:** ${SPEC_KIND} v${SPEC_VERSION} · **Status:** Entwurf (nicht freigegeben)`,
    '## Ziel\n\n' + quote(spec.task.purpose),
    '## Verantwortung\n\n' + quote(spec.task.responsibleRole),
    '## Ist-Ablauf und Baseline\n\n' + quote(spec.process.currentStateBaseline),
    '## Daten und Quellen\n\n**Datenklasse:** ' + spec.data.classification + '\n\n' + quote(spec.data.sources),
    '## Ein- und Ausgabe\n\n### Eingabe\n\n' + quote(spec.io.input) + '\n\n### Erwartetes Ergebnis\n\n' + quote(spec.io.output),
    '## Berechtigungsgrenzen\n\n### Erlaubt\n\n' + quote(spec.permissions.allowedActions) + '\n\n### Verboten\n\n' + quote(spec.permissions.forbiddenActions),
    '## Qualität und Grenzfälle\n\n### Kriterien\n\n' + list(spec.quality.criteria) + '\n\n### Grenzfälle\n\n' + list(spec.quality.edgeCases) + '\n\n### Eskalation\n\n' + quote(spec.quality.escalation),
    '## Betrieb und Freigabe\n\n### Fallback\n\n' + quote(spec.operations.fallback) + '\n\n### Freigabeverantwortung\n\n' + quote(spec.operations.approvalRole) + '\n\n### Wartung\n\n' + quote(spec.operations.maintenance),
    '## Abnahmekriterien\n\n' + list(spec.acceptanceCriteria),
    '> Dieser Export ist ein Entwurf. Er erteilt keine fachliche, rechtliche oder produktive Freigabe.'
  ];
  return `${sections.join('\n\n')}\n`;
}

export function specToFormValues(spec) {
  const { errors } = validateTaskSpec(spec);
  if (errors.length > 0) throw new Error('Ungültige Aufgabenspezifikation kann nicht ins Formular geladen werden.');
  return {
    title: spec.task.title,
    purpose: spec.task.purpose,
    responsibleRole: spec.task.responsibleRole,
    currentStateBaseline: spec.process.currentStateBaseline,
    classification: spec.data.classification,
    sources: spec.data.sources,
    input: spec.io.input,
    output: spec.io.output,
    allowedActions: spec.permissions.allowedActions,
    forbiddenActions: spec.permissions.forbiddenActions,
    criteria: encodeTextList(spec.quality.criteria),
    edgeCases: encodeTextList(spec.quality.edgeCases),
    escalation: spec.quality.escalation,
    fallback: spec.operations.fallback,
    approvalRole: spec.operations.approvalRole,
    maintenance: spec.operations.maintenance,
    acceptanceCriteria: encodeTextList(spec.acceptanceCriteria)
  };
}

function getFormValues(form) {
  return Object.fromEntries([...new FormData(form).entries()].map(([key, value]) => [key, String(value)]));
}

function renderMessages(container, messages, kind) {
  container.replaceChildren();
  container.hidden = messages.length === 0;
  if (messages.length === 0) return;
  const heading = document.createElement('strong');
  heading.textContent = kind === 'errors' ? 'Bitte korrigieren:' : 'Hinweis:';
  const list = document.createElement('ul');
  for (const message of messages) {
    const item = document.createElement('li');
    if (kind === 'errors' && message.fieldId) {
      const link = document.createElement('a');
      link.href = `#${message.fieldId}`;
      link.dataset.fieldName = message.fieldName;
      link.textContent = message.message;
      item.append(link);
    } else {
      item.textContent = message.message;
    }
    list.append(item);
  }
  container.append(heading, list);
}

function saveTextFile(fileName, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function fieldNameForPath(value) {
  const parts = value.split('.');
  if (parts[0] === 'quality' && parts[1] === 'criteria') return 'criteria';
  if (parts[0] === 'quality' && parts[1] === 'edgeCases') return 'edgeCases';
  if (parts[0] === 'acceptanceCriteria') return 'acceptanceCriteria';
  return parts.at(-1);
}

function initializeTool() {
  const form = document.querySelector('#task-spec-form');
  if (!form) return;
  const startPanel = document.querySelector('#tool-start');
  const progressPanel = document.querySelector('#wizard-progress');
  const initializationMessage = document.querySelector('#tool-init-fallback');
  const fieldsets = [...form.querySelectorAll('fieldset[data-wizard-step]')];
  const stepCount = document.querySelector('#wizard-step-count');
  const stepTitle = document.querySelector('#wizard-step-title');
  const progressBar = document.querySelector('#wizard-progress-bar');
  const stepLabels = [...document.querySelectorAll('[data-step-label]')];
  const backButton = document.querySelector('#wizard-back');
  const nextButton = document.querySelector('#wizard-next');
  const previewButton = document.querySelector('#create-preview');
  const previewPanel = document.querySelector('#preview-panel');
  const editButton = document.querySelector('#edit-specification');
  const errorsBox = document.querySelector('#task-spec-errors');
  const warningsBox = document.querySelector('#task-spec-warnings');
  const previewWarnings = document.querySelector('#preview-warnings');
  const preview = document.querySelector('#task-spec-preview');
  const jsonButton = document.querySelector('#download-json');
  const markdownButton = document.querySelector('#download-markdown');
  const fileInput = document.querySelector('#import-json');
  let currentSpec = null;
  let activeStep = 0;
  let hasUnsavedChanges = false;
  let importGeneration = 0;
  let validationAttempted = false;
  let allErrorsVisible = false;
  const stepPaths = [
    ['task.title', 'task.purpose', 'task.responsibleRole', 'process.currentStateBaseline'],
    ['data.classification', 'data.sources', 'io.input', 'io.output'],
    ['permissions.allowedActions', 'permissions.forbiddenActions', 'quality.criteria', 'quality.edgeCases', 'quality.escalation'],
    ['operations.fallback', 'operations.approvalRole', 'operations.maintenance', 'acceptanceCriteria']
  ];

  form.hidden = true;
  startPanel.hidden = false;
  progressPanel.hidden = true;
  fieldsets.forEach((fieldset) => { fieldset.hidden = true; });

  function focusFirstField(stepIndex) {
    fieldsets[stepIndex]?.querySelector('input, textarea, select')?.focus();
  }

  function showStep(stepIndex, focus = true) {
    activeStep = Math.max(0, Math.min(stepIndex, fieldsets.length - 1));
    form.hidden = false;
    startPanel.hidden = true;
    progressPanel.hidden = false;
    fieldsets.forEach((fieldset, index) => {
      fieldset.hidden = index !== activeStep;
    });
    stepLabels.forEach((label, index) => {
      if (index === activeStep) label.setAttribute('aria-current', 'step');
      else label.removeAttribute('aria-current');
      label.classList.toggle('is-complete', index < activeStep);
    });
    stepCount.textContent = `Schritt ${activeStep + 1} von ${fieldsets.length}`;
    stepTitle.textContent = fieldsets[activeStep].querySelector('legend').textContent;
    progressBar.value = activeStep + 1;
    backButton.hidden = activeStep === 0;
    nextButton.hidden = activeStep === fieldsets.length - 1;
    previewButton.hidden = activeStep !== fieldsets.length - 1;
    if (focus) focusFirstField(activeStep);
  }

  function errorsForStep(errors, stepIndex) {
    return errors.filter(({ path }) => (path === '' && stepIndex === fieldsets.length - 1)
      || stepPaths[stepIndex].some((prefix) => path === prefix || path.startsWith(`${prefix}.`)));
  }

  function clearFieldErrors() {
    form.querySelectorAll('[data-field-error]').forEach((message) => message.remove());
    form.querySelectorAll('[aria-invalid="true"]').forEach((field) => {
      field.removeAttribute('aria-invalid');
      const describedBy = (field.getAttribute('aria-describedby') ?? '').split(/\s+/u)
        .filter((id) => id && id !== `${field.id}-error`);
      if (describedBy.length > 0) field.setAttribute('aria-describedby', describedBy.join(' '));
      else field.removeAttribute('aria-describedby');
    });
  }

  function renderValidationErrors(errors) {
    clearFieldErrors();
    const messages = errors.map((error) => {
      const fieldName = fieldNameForPath(error.path);
      const field = fieldName ? form.elements.namedItem(fieldName) : null;
      if (field && field.id) {
        field.setAttribute('aria-invalid', 'true');
        const errorId = `${field.id}-error`;
        const describedBy = new Set((field.getAttribute('aria-describedby') ?? '').split(/\s+/u).filter(Boolean));
        describedBy.add(errorId);
        field.setAttribute('aria-describedby', [...describedBy].join(' '));
        let detail = document.getElementById(errorId);
        if (!detail) {
          detail = document.createElement('p');
          detail.id = errorId;
          detail.className = 'field-error';
          detail.dataset.fieldError = 'true';
          field.insertAdjacentElement('afterend', detail);
        }
        detail.textContent = error.message;
        return { ...error, fieldId: field.id, fieldName };
      }
      return error;
    });
    renderMessages(errorsBox, messages, 'errors');
  }

  function showPreviewAndFocus() {
    previewPanel.scrollIntoView({ block: 'start', behavior: 'instant' });
    document.querySelector('#export-title').focus();
  }

  function applyValues(values) {
    for (const [name, value] of Object.entries(values)) {
      const field = form.elements.namedItem(name);
      if (field) field.value = value;
    }
  }

  function displaySpec(spec, warnings = []) {
    currentSpec = spec;
    preview.textContent = taskSpecToMarkdown(spec);
    renderMessages(previewWarnings, warnings, 'warnings');
    previewPanel.hidden = false;
    preview.hidden = false;
    jsonButton.hidden = false;
    markdownButton.hidden = false;
  }

  function clearPreview() {
    currentSpec = null;
    previewPanel.hidden = true;
    preview.hidden = true;
    previewWarnings.hidden = true;
    jsonButton.hidden = true;
    markdownButton.hidden = true;
  }

  function currentValidation() {
    return validateTaskSpec(createTaskSpec(getFormValues(form)));
  }

  function validateStep(stepIndex) {
    validationAttempted = true;
    allErrorsVisible = false;
    const result = currentValidation();
    const errors = errorsForStep(result.errors, stepIndex);
    const warnings = result.warnings.filter(({ path }) => stepPaths[stepIndex].some((prefix) => path === prefix || path.startsWith(`${prefix}.`)));
    renderValidationErrors(errors);
    renderMessages(warningsBox, warnings, 'warnings');
    if (errors.length > 0) {
      const fieldName = fieldNameForPath(errors[0].path);
      form.elements.namedItem(fieldName)?.focus();
      if (!fieldName) errorsBox.focus();
      return false;
    }
    return true;
  }

  function confirmDiscard() {
    return !hasUnsavedChanges || window.confirm('Nicht exportierte Änderungen verwerfen?');
  }

  function handleFormChange() {
    importGeneration += 1;
    hasUnsavedChanges = true;
    clearPreview();
    if (validationAttempted) {
      const result = currentValidation();
      renderValidationErrors(allErrorsVisible ? result.errors : errorsForStep(result.errors, activeStep));
      renderMessages(warningsBox, result.warnings, 'warnings');
    }
  }

  function stepForFieldName(fieldName) {
    return stepPaths.findIndex((paths) => paths.some((path) => fieldNameForPath(path) === fieldName));
  }

  function showImportError(message) {
    showStep(0, false);
    renderValidationErrors([{ path: '', message }]);
    errorsBox.focus();
  }

  function replaceWithExample() {
    importGeneration += 1;
    applyValues(EXAMPLE_VALUES);
    hasUnsavedChanges = false;
    validationAttempted = false;
    allErrorsVisible = false;
    clearFieldErrors();
    renderMessages(errorsBox, [], 'errors');
    renderMessages(warningsBox, [], 'warnings');
    showStep(0, false);
    const spec = createTaskSpec(EXAMPLE_VALUES);
    displaySpec(spec, validateTaskSpec(spec).warnings);
    showPreviewAndFocus();
  }

  errorsBox.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-field-name]');
    if (!link) return;
    event.preventDefault();
    const stepIndex = stepForFieldName(link.dataset.fieldName);
    if (stepIndex >= 0) showStep(stepIndex, false);
    form.elements.namedItem(link.dataset.fieldName)?.focus();
  });

  document.querySelector('#start-own').addEventListener('click', () => {
    importGeneration += 1;
    hasUnsavedChanges = false;
    validationAttempted = false;
    allErrorsVisible = false;
    clearFieldErrors();
    renderMessages(errorsBox, [], 'errors');
    renderMessages(warningsBox, [], 'warnings');
    showStep(0);
  });

  backButton.addEventListener('click', () => showStep(activeStep - 1));
  nextButton.addEventListener('click', () => {
    if (validateStep(activeStep)) showStep(activeStep + 1);
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (activeStep < fieldsets.length - 1) {
      if (validateStep(activeStep)) showStep(activeStep + 1);
      return;
    }
    const spec = createTaskSpec(getFormValues(form));
    const result = validateTaskSpec(spec);
    validationAttempted = true;
    allErrorsVisible = true;
    renderValidationErrors(result.errors);
    renderMessages(warningsBox, result.warnings, 'warnings');
    if (result.errors.length > 0) {
      const firstInvalidStep = stepPaths.findIndex((paths) => paths.some((prefix) => result.errors.some(({ path }) => path === prefix || path.startsWith(`${prefix}.`))));
      const targetStep = firstInvalidStep < 0 ? fieldsets.length - 1 : firstInvalidStep;
      showStep(targetStep, false);
      const firstStepError = errorsForStep(result.errors, activeStep)[0];
      const fieldName = firstStepError ? fieldNameForPath(firstStepError.path) : '';
      if (fieldName) form.elements.namedItem(fieldName)?.focus();
      else errorsBox.focus();
      return;
    }
    displaySpec(spec, result.warnings);
    showPreviewAndFocus();
  });

  document.querySelector('#load-example').addEventListener('click', () => {
    if (confirmDiscard()) replaceWithExample();
  });

  form.addEventListener('reset', (event) => {
    if (!confirmDiscard()) {
      event.preventDefault();
      return;
    }
    importGeneration += 1;
    hasUnsavedChanges = false;
    validationAttempted = false;
    allErrorsVisible = false;
    clearPreview();
    clearFieldErrors();
    activeStep = 0;
    startPanel.hidden = false;
    progressPanel.hidden = true;
    form.hidden = true;
    renderMessages(errorsBox, [], 'errors');
    renderMessages(warningsBox, [], 'warnings');
    document.querySelector('#tool-start-title').focus();
  });

  editButton.addEventListener('click', () => {
    validationAttempted = false;
    allErrorsVisible = false;
    clearFieldErrors();
    renderMessages(errorsBox, [], 'errors');
    renderMessages(warningsBox, [], 'warnings');
    showStep(0);
    form.scrollIntoView({ block: 'start', behavior: 'instant' });
  });

  form.addEventListener('input', handleFormChange);
  form.addEventListener('change', handleFormChange);

  document.querySelectorAll('#choose-import, #choose-import-active').forEach((button) => {
    button.addEventListener('click', () => fileInput.click());
  });
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    fileInput.value = '';
    if (!file) return;
    if (!confirmDiscard()) return;
    const requestId = ++importGeneration;
    if (file.size > MAX_IMPORT_BYTES) {
      showImportError(`Datei überschreitet die Grenze von ${MAX_IMPORT_BYTES / 1024} KiB.`);
      return;
    }
    if (!file.name.toLowerCase().endsWith('.json')) {
      showImportError('Bitte eine Datei mit der Endung .json auswählen.');
      return;
    }
    try {
      const imported = JSON.parse(await file.text());
      if (requestId !== importGeneration) return;
      const result = validateTaskSpec(imported);
      allErrorsVisible = true;
      showStep(0, false);
      renderValidationErrors(result.errors);
      renderMessages(warningsBox, result.warnings, 'warnings');
      if (result.errors.length > 0) {
        errorsBox.focus();
        return;
      }
      const canonical = createTaskSpec(specToFormValues(imported));
      applyValues(specToFormValues(canonical));
      hasUnsavedChanges = false;
      validationAttempted = false;
      displaySpec(canonical, result.warnings);
      showPreviewAndFocus();
    } catch {
      if (requestId !== importGeneration) return;
      showImportError('Import nicht möglich: Die Datei ist nicht lesbares JSON oder entspricht nicht dem unterstützten Format.');
    }
  });

  jsonButton.addEventListener('click', () => {
    if (currentSpec) saveTextFile('task-spec-v1.json', serializeTaskSpec(currentSpec), 'application/json;charset=utf-8');
  });
  markdownButton.addEventListener('click', () => {
    if (currentSpec) saveTextFile('task-spec.md', taskSpecToMarkdown(currentSpec), 'text/markdown;charset=utf-8');
  });

  initializationMessage.hidden = true;
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initializeTool, { once: true });
  else initializeTool();
}
