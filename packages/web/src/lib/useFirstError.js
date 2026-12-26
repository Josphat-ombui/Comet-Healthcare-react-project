import { useEffect, useRef } from 'react'

/** Gives a form its ref and, when answers were refused, takes people to the first one. */
export default function useFirstError(errors) {
  const formRef = useRef(null)
  useEffect(() => {
    if (Object.keys(errors).length) formRef.current?.querySelector('[aria-invalid="true"]')?.focus()
  }, [errors])
  return formRef
}
