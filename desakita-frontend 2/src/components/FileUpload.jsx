import { useId, useRef, useState } from 'react'
import { FileText, Upload, X } from 'lucide-react'
import { formatBytes } from '../lib/format'

const ACCEPT = '.jpg,.jpeg,.png,.pdf'
const ALLOWED = ['image/jpeg', 'image/png', 'application/pdf']
const MAX_SIZE = 2 * 1024 * 1024

export default function FileUpload({ label, hint, file, onChange, required = true }) {
  const inputId = useId()
  const inputRef = useRef(null)
  const [error, setError] = useState('')
  const [dragging, setDragging] = useState(false)

  const validateAndSet = (candidate) => {
    if (!candidate) return
    if (!ALLOWED.includes(candidate.type)) {
      setError('Format berkas harus JPG, PNG, atau PDF.')
      return
    }
    if (candidate.size > MAX_SIZE) {
      setError('Ukuran berkas melebihi 2 MB.')
      return
    }
    setError('')
    onChange({
      name: candidate.name,
      size: candidate.size,
      type: candidate.type,
    })
  }

  return (
    <div className="form-field">
      <span>
        {label} {required && <em className="required-mark">*</em>}
      </span>
      {file ? (
        <div className="file-picked">
          <span className="file-picked-icon">
            <FileText size={18} />
          </span>
          <div>
            <strong>{file.name}</strong>
            <small>{formatBytes(file.size)}</small>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label={`Hapus ${label}`}
            onClick={() => {
              onChange(null)
              setError('')
              if (inputRef.current) inputRef.current.value = ''
            }}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`file-drop ${dragging ? 'is-dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault()
            setDragging(false)
            validateAndSet(event.dataTransfer.files?.[0])
          }}
        >
          <Upload size={19} />
          <div>
            <strong>Pilih berkas atau tarik ke sini</strong>
            <small>{hint || 'JPG, PNG, atau PDF · maksimal 2 MB'}</small>
          </div>
          <input
            ref={inputRef}
            id={inputId}
            type="file"
            accept={ACCEPT}
            onChange={(event) => validateAndSet(event.target.files?.[0])}
          />
        </label>
      )}
      {error && <small className="field-error">{error}</small>}
    </div>
  )
}
