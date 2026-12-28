const sections = ['context', 'challenge', 'solution', 'outcome']

// Joins the filled sections into one Markdown block, for projects without a full case study.
export function narrativeToContent(narrative) {
  return sections
    .filter((key) => narrative[key])
    .map((key) => `## ${key[0].toUpperCase()}${key.slice(1)}\n\n${narrative[key]}`)
    .join('\n\n')
}

export function isCompleteNarrative(narrative) {
  return sections.every((key) => narrative[key])
}

export function isSameNarrative(first, second) {
  return sections.every((key) => first[key] === second[key])
}

export function narrativeFromForm(fields) {
  return Object.fromEntries(sections.map((key) => [key, fields.get(key).toString().trim()]))
}

export function narrativeFromProject(project) {
  const clean = (value) => (value || '').replace(/\r\n/g, '\n').trim()
  const study = project?.case_study
  if (study) {
    return {
      context: clean(study.context),
      challenge: clean(study.the_challenge),
      solution: clean(study.the_solution),
      outcome: clean(study.outcome),
    }
  }

  const content = clean(project?.content)
  const narrative = { context: '', challenge: '', solution: '', outcome: '' }
  const parts = content.split(/^## (Context|Challenge|Solution|Outcome)\n\n/m)
  for (let index = 1; index < parts.length; index += 2) {
    narrative[parts[index].toLowerCase()] = parts[index + 1].trim()
  }
  // Content written another way does not survive the split, so keep it whole instead of losing text.
  return narrativeToContent(narrative) === content ? narrative : { context: content, challenge: '', solution: '', outcome: '' }
}
