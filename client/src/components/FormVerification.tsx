type Props = { value: string; onChange: (value: string) => void; secondary?: boolean };

// Keep spam checks on the server. Avoid contact and website labels that invite autofill.
export function FormVerification({value, onChange, secondary}: Props) {
  return <div aria-hidden="true" style={{position:'absolute',left:'-10000px',width:1,height:1,overflow:'hidden'}}>
    <input type="text" name={secondary ? 'extra_entry_b' : 'extra_entry_a'}
      tabIndex={-1} autoComplete="off" data-1p-ignore="true" data-lpignore="true"
      data-bwignore="true" value={value} onChange={e=>onChange(e.target.value)} />
  </div>;
}

export function VerificationRetry({clear}: {clear: () => void}) {
  return <div role="alert" className="my-4 rounded-lg border border-amber-400 bg-amber-50 p-4 text-slate-900">
    <p>Your request hasn’t been sent. Autofill may have filled an extra field. Clear it, then submit again. Your answers will stay here.</p>
    <button type="button" className="mt-2 font-bold underline" onClick={clear}>Clear extra field</button>
  </div>;
}
