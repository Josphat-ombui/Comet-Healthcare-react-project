import { useEffect, useMemo, useState } from 'react'
import { useContent } from '../context/ContentContext.jsx'
import { api } from './api.js'
import { findExpertProfile, publicExperts, withProfile } from './experts.js'

/**
 * The specialists on the website, in the editor's order. They show at once and
 * are narrowed to those open for booking when the server answers.
 */
export function useExperts() {
  const { site } = useContent()
  const [providers, setProviders] = useState(null)
  const [state, setState] = useState('loading')

  useEffect(() => {
    let active = true
    api.get('/providers?pageSize=50')
      .then((res) => {
        if (!active) return
        setProviders(res.items?.length ? res.items : null)
        setState('ready')
      })
      .catch(() => active && setState('offline'))
    return () => { active = false }
  }, [])

  const experts = useMemo(() => {
    const profiles = publicExperts(site)
    if (!providers) return profiles.map((profile) => ({ ...profile, id: profile.slug }))
    const rank = (provider) => {
      const index = profiles.indexOf(findExpertProfile(provider.slug, site))
      return index < 0 ? profiles.length : index
    }
    return providers
      .filter((provider) => findExpertProfile(provider.slug, site)?.visible !== false)
      .sort((a, b) => rank(a) - rank(b))
      .map((provider) => withProfile(provider, site))
  }, [providers, site])

  return { experts, loading: state === 'loading', offline: state === 'offline' }
}
