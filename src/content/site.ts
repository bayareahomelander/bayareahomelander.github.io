// What every page shares: the name, the ways to reach Paco and the navigation.

export const person = {
  name: 'Paco Sun',
  location: 'Vancouver, Canada',
}

export const links = {
  email: 'sunweichenp@gmail.com',
  github: 'https://github.com/bayareahomelander',
  linkedin: 'https://www.linkedin.com/in/weichensun/',
  // From Paco's earlier site, where it is the link for Paco's writing.
  medium: 'https://medium.com/@pacosun',
  // Paco's résumé, in public/. It downloads under a readable name rather than the URL's.
  resume: '/paco-sun-resume.pdf',
  resumeFile: 'Paco Sun Resume.pdf',
}

/** The footer's copy button and the toast it shows. Many visitors have no mail app for a mailto: link. */
export const copyEmail = {
  button: 'Copy',
  /** Added for screen readers, after the button's word. */
  what: ' email address',
  done: 'Email address copied',
  failed: 'Couldn’t copy the address',
}

export type Section = 'home' | 'projects' | 'writing'

// No Experience page: the home page's Experience section is enough.
export const nav: { section: Section; label: string; href: string }[] = [
  { section: 'projects', label: 'Projects', href: '/projects/' },
  { section: 'writing', label: 'Writing', href: '/writing/' },
]
