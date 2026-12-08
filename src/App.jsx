import { useEffect, useMemo, useState } from 'react'
import { CalendarDays, Check, ChevronDown, CircleDollarSign, Download, Eye, FilePlus2, FileText, Music2, Plus, Printer, Save, Trash2, X } from 'lucide-react'
import { Button } from './components/ui/button'
import { Input } from './components/ui/input'
import { Select } from './components/ui/select'
import { Card } from './components/ui/card'
import logoAsset from './assets/eden-logo.webp'

const blankItem = () => ({ id: crypto.randomUUID(), description: '', qty: '', rate: '' })
const savedBillKey = 'edenSchoolBill'
const hasValue = (value) => value != null && value !== ''
const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const maxClassDays = 2

const blankBill = () => ({
  receiptNo: '',
  billDate: '',
  academicYear: '',
  dueDate: '',
  studentName: '',
  guardian: '',
  mobile: '',
  level: '',
  instrument: '',
  classType: '',
  classDays: [],
  batch: '',
  startTime: '',
  endTime: '',
  items: [blankItem()],
  discount: '',
  paid: '',
  paymentMode: '',
  transactionId: '',
  receivedBy: '',
  notes: '',
  schoolAddress: 'Door No. 50-40-26, Bhanu Prakash Nilayam, 2nd Floor, Konaseema Street, TPT Colony, Seethamadhara, Opp. AP Grameena Bank, Visakhapatnam, AP – 530013, India',
})
const money = (value) => `₹${(Number(value) || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const optionalMoney = (value) => value === '' ? '—' : money(value)
const feeAmount = (item) => item.qty === '' || item.rate === '' ? '' : (Number(item.qty) || 0) * (Number(item.rate) || 0)
const dateLabel = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

function Field({ label, children, className = '' }) { return <label className={`field ${className}`}><span>{label}</span>{children}</label> }
function SectionHeading({ children, trailing }) { return <div className="section-heading"><span>{children}</span>{trailing}</div> }

export default function App() {
  const [bill, setBill] = useState(blankBill)
  const [preview, setPreview] = useState(false)
  const [notice, setNotice] = useState('')
  const { classDays, items, schoolAddress, ...receiptFields } = bill
  const selectedDays = daysOfWeek.filter(day => classDays.includes(day))
  const classSchedule = selectedDays.join(', ') || bill.batch
  const hasBillEntries = classDays.length > 0 || Object.values(receiptFields).some(hasValue) ||
    items.some(({ description, qty, rate }) => [description, qty, rate].some(hasValue))
  useEffect(() => { if (!notice) return undefined; const timer = window.setTimeout(() => setNotice(''), 3200); return () => window.clearTimeout(timer) }, [notice])
  useEffect(() => { const closeOnEscape = event => { if (event.key === 'Escape') setPreview(false) }; window.addEventListener('keydown', closeOnEscape); return () => window.removeEventListener('keydown', closeOnEscape) }, [])
  const subtotal = useMemo(() => bill.items.reduce((sum, item) => sum + (feeAmount(item) || 0), 0), [bill.items])
  const hasFeeAmount = bill.items.some(item => feeAmount(item) !== '')
  const hasTotal = hasFeeAmount || bill.discount !== ''
  const hasBalance = hasTotal || bill.paid !== ''
  const total = Math.max(0, subtotal - Math.max(0, Number(bill.discount) || 0))
  const balance = Math.max(0, total - Math.max(0, Number(bill.paid) || 0))
  const paymentStatus = total > 0 && Number(bill.paid) >= total ? 'Paid in Full' : Number(bill.paid) > 0 ? 'Partially Paid' : 'Pending'
  const status = hasBalance ? paymentStatus : ''
  const update = (key, value) => setBill(current => ({ ...current, [key]: value }))
  const toggleClassDay = (day) => setBill(current => {
    const days = current.classDays
    if (days.includes(day)) {
      return { ...current, classDays: days.filter(selected => selected !== day) }
    }
    if (days.length >= maxClassDays) return current
    return { ...current, classDays: [...days, day], batch: '' }
  })
  const updateItem = (id, key, value) => setBill(current => ({ ...current, items: current.items.map(item => item.id === id ? { ...item, [key]: value } : item) }))
  const addItem = () => setBill(current => ({ ...current, items: [...current.items, blankItem()] }))
  const removeItem = (id) => setBill(current => ({ ...current, items: current.items.length > 1 ? current.items.filter(item => item.id !== id) : [blankItem()] }))
  const newBill = () => {
    if (!hasBillEntries) return
    setBill(blankBill())
    setNotice('New receipt started')
  }
  const clearForm = () => { setBill({ ...blankBill(), schoolAddress }); setNotice('Form cleared') }
  const saveBill = () => {
    if (!hasBillEntries) return
    try {
      localStorage.setItem(savedBillKey, JSON.stringify(bill))
      setNotice('Bill saved in this browser')
    } catch {
      setNotice('Bill could not be saved in this browser')
    }
  }
  const loadBill = () => {
    try {
      const saved = localStorage.getItem(savedBillKey)
      if (!saved) {
        setNotice('No saved bill in this browser')
        return
      }
      const { logo: _legacyLogo, classDays: savedDays, ...savedBill } = JSON.parse(saved) ?? {}
      const validDays = Array.isArray(savedDays) ? daysOfWeek.filter(day => savedDays.includes(day)) : []
      setBill({ ...blankBill(), ...savedBill, classDays: validDays.slice(0, maxClassDays) })
      setNotice('Saved bill loaded')
    } catch {
      setNotice('Saved bill could not be loaded')
    }
  }

  return <main className="app-shell">
    <div className="toolbar no-print">
      <div className="toolbar-brand"><div className="toolbar-mark"><Music2 size={19}/></div><div><strong>Eden School of Music</strong><small>Student fee receipt</small></div></div>
      <div className="toolbar-actions">
        <Button variant="outline" className="tool-button" onClick={() => setPreview(true)}><Eye size={16}/> Preview</Button>
        <Button variant="outline" className="tool-button" disabled={!hasBillEntries} onClick={newBill}><FilePlus2 size={16}/> New Bill</Button>
        <Button variant="outline" className="tool-button" disabled={!hasBillEntries} onClick={saveBill}><Save size={16}/> Save Bill</Button>
        <Button variant="outline" className="tool-button" onClick={loadBill}><Download size={16}/> Load Saved</Button>
        <Button variant="ghost" className="tool-button clear-button" onClick={clearForm}><Trash2 size={15}/> Clear</Button>
        <Button variant="gold" className="print-button" onClick={() => window.print()}><Printer size={16}/> Print / Save PDF</Button>
      </div>
    </div>
    <div className="page-wrap">
      <div className="workspace-title no-print"><div><p className="eyebrow">ADMINISTRATION <span>•</span> BILLING</p><h1>Student fee receipt</h1><p className="subtitle">Prepare a polished payment record for your music students.</p></div><div className="secure-badge"><span></span>One saved bill per browser</div></div>
      <Card className="receipt-sheet">
        <div className="receipt-topline"/>
        <header className="receipt-header">
          <div className="brand-block">
            <img className="school-logo default-school-logo" src={logoAsset} alt="Eden School of Music logo"/>
            <div className="tagline">LEARN <i>•</i> PRACTICE <i>•</i> GROW</div>
          </div>
          <div className="school-contact"><div className="contact-label">STUDENT FEE RECEIPT</div><div>Music Lessons <i>•</i> Instrument Training</div><div className="school-address">{bill.schoolAddress}</div><div><strong>Contact:</strong> 9849982367 / 7799184847</div></div>
        </header>
        <div className="receipt-title"><div className="receipt-title-icon"><FileText size={18}/></div><div><h2>FEE RECEIPT / INVOICE</h2><p>OFFICIAL PAYMENT RECORD <span>•</span> KEEP THIS RECEIPT FOR YOUR REFERENCE</p></div><div className="receipt-status">{status && <span className={`status-dot ${status === 'Paid in Full' ? 'paid' : status === 'Pending' ? 'pending' : ''}`}></span>}{status || '—'}</div></div>
        <div className="meta-grid">
          <Field label="Receipt No."><Input placeholder="ESM-0001" value={bill.receiptNo} onChange={e => update('receiptNo', e.target.value)}/></Field>
          <Field label="Date"><Input type="date" value={bill.billDate} onChange={e => update('billDate', e.target.value)}/></Field>
          <Field label="Academic Year"><Input placeholder="e.g. 2026–2027" value={bill.academicYear} onChange={e => update('academicYear', e.target.value)}/></Field>
          <Field label="Due Date"><Input type="date" value={bill.dueDate} onChange={e => update('dueDate', e.target.value)}/></Field>
        </div>
        <section className="student-card">
          <SectionHeading trailing={<span className="section-icon"><Music2 size={15}/></span>}>STUDENT DETAILS</SectionHeading>
          <div className="student-grid">
            <Field label="Student Name"><Input placeholder="Enter full name" value={bill.studentName} onChange={e => update('studentName', e.target.value)}/></Field>
            <Field label="Parent / Guardian"><Input placeholder="Enter name" value={bill.guardian} onChange={e => update('guardian', e.target.value)}/></Field>
            <Field label="Mobile Number"><Input type="tel" placeholder="Student / parent contact" value={bill.mobile} onChange={e => update('mobile', e.target.value)}/></Field>
            <Field label="Student Level"><Select value={bill.level} onChange={e => update('level', e.target.value)}><option value="">Select level</option><option>Beginner</option><option>Intermediate</option><option>Professional</option></Select></Field>
            <Field label="Instrument"><Select value={bill.instrument} onChange={e => update('instrument', e.target.value)}><option value="">Select instrument</option><option>Keyboard</option><option>Guitar</option><option>Ukulele</option><option>Tabla</option><option>Music Theory</option><option>Vocal / Singing</option><option>Other</option></Select></Field>
            <Field label="Type of Class"><Select value={bill.classType} onChange={e => update('classType', e.target.value)}><option value="">Select class type</option><option>Online</option><option>Offline</option></Select></Field>
            <Field label="Class Time"><div className="time-fields"><Input aria-label="Class start time" type="time" value={bill.startTime} onChange={e => update('startTime', e.target.value)}/><span>to</span><Input aria-label="Class end time" type="time" value={bill.endTime} onChange={e => update('endTime', e.target.value)}/></div></Field>
            <fieldset className="class-days no-print" aria-describedby="class-days-limit">
              <legend>Class Days / Batch</legend>
              <p id="class-days-limit">Select up to two days per week.</p>
              <div className="weekday-options">
                {daysOfWeek.map(day => {
                  const checked = classDays.includes(day)
                  return <label className="weekday-option" key={day}>
                    <input type="checkbox" checked={checked} disabled={!checked && classDays.length >= maxClassDays} onChange={() => toggleClassDay(day)}/>
                    {day}
                  </label>
                })}
              </div>
              {bill.batch && !classDays.length && <p>Saved schedule: {bill.batch}</p>}
            </fieldset>
            <div className="class-days-print"><strong>Class Days / Batch</strong> {classSchedule || '—'}</div>
          </div>
        </section>
        <section className="fees-section">
          <SectionHeading trailing={<span className="fee-count">{bill.items.length} {bill.items.length === 1 ? 'item' : 'items'}</span>}>FEE DETAILS</SectionHeading>
          <div className="table-scroll"><table className="fee-table"><thead><tr><th>DESCRIPTION</th><th className="align-right qty-col">QTY</th><th className="align-right rate-col">RATE (₹)</th><th className="align-right amount-col">AMOUNT (₹)</th><th className="remove-col no-print"></th></tr></thead><tbody>
            {bill.items.map((item, index) => { const amount = feeAmount(item); return <tr key={item.id}><td><Input aria-label={`Fee description ${index + 1}`} className="table-input description-input" placeholder="e.g. Monthly Keyboard Tuition Fee" value={item.description} onChange={e => updateItem(item.id, 'description', e.target.value)}/></td><td><Input aria-label={`Quantity ${index + 1}`} className="table-input number-input" type="number" min="0" placeholder="Qty" value={item.qty} onChange={e => updateItem(item.id, 'qty', e.target.value)}/></td><td><Input aria-label={`Rate ${index + 1}`} className="table-input number-input" type="number" min="0" step="0.01" placeholder="Rate" value={item.rate} onChange={e => updateItem(item.id, 'rate', e.target.value)}/></td><td className="line-amount">{optionalMoney(amount)}</td><td className="no-print"><Button variant="destructive" size="icon" className="remove-item" aria-label={`Remove fee item ${index + 1}`} onClick={() => removeItem(item.id)}><X size={15}/></Button></td></tr> })}
          </tbody></table></div>
          <Button variant="secondary" size="sm" className="add-item no-print" onClick={addItem}><Plus size={15}/> Add fee / item</Button>
        </section>
        <div className="totals-area"><div className="totals-card">
          <div className="total-row"><span>Subtotal</span><strong>{optionalMoney(hasFeeAmount ? subtotal : '')}</strong></div>
          <div className="total-row"><label htmlFor="discount">Discount (₹)</label><Input id="discount" className="money-input" type="number" min="0" placeholder="Discount" value={bill.discount} onChange={e => update('discount', e.target.value)}/></div>
          <div className="total-row total-fee"><span>Total Fee</span><strong>{optionalMoney(hasTotal ? total : '')}</strong></div>
          <div className="total-row"><label htmlFor="paid">Amount Paid (₹)</label><Input id="paid" className="money-input" type="number" min="0" placeholder="Amount paid" value={bill.paid} onChange={e => update('paid', e.target.value)}/></div>
          <div className="total-row balance-row"><span>Balance Due</span><strong>{optionalMoney(hasBalance ? balance : '')}</strong></div>
        </div></div>
        <section className="payment-card">
          <SectionHeading trailing={<span className="section-icon"><CircleDollarSign size={15}/></span>}>PAYMENT INFORMATION</SectionHeading>
          <div className="payment-grid">
            <Field label="Payment Mode"><Select value={bill.paymentMode} onChange={e => update('paymentMode', e.target.value)}><option value="">Select payment mode</option><option>Cash</option><option>UPI</option><option>Bank Transfer</option><option>Card</option><option>Other</option></Select></Field>
            <Field label="Transaction ID"><Input placeholder="UPI / transaction reference" value={bill.transactionId} onChange={e => update('transactionId', e.target.value)}/></Field>
            <Field label="Payment Status"><div className="readonly-status">{status && <span className={`status-dot ${status === 'Paid in Full' ? 'paid' : status === 'Pending' ? 'pending' : ''}`}></span>}{status || '—'}<ChevronDown size={14}/></div></Field>
            <Field label="Received By"><Input placeholder="Enter recipient name" value={bill.receivedBy} onChange={e => update('receivedBy', e.target.value)}/></Field>
          </div>
        </section>
        <Field label="Notes / Fee Period" className="notes-field"><Input placeholder="e.g. Tuition fee for December 2026" value={bill.notes} onChange={e => update('notes', e.target.value)}/></Field>
        <div className="computer-note"><span className="computer-icon"><Check size={15}/></span><div><strong>COMPUTER-GENERATED RECEIPT</strong><span>No physical signature is required.</span></div></div>
        <footer className="receipt-footer"><strong>Thank you for learning with Eden School of Music.</strong><span>LEARN MUSIC <i>•</i> LIVE MUSIC <i>•</i> BE THE MUSIC</span><small>This is a computer-generated receipt. Please retain it for your records.</small></footer>
      </Card>
      <div className="page-footnote no-print"><CalendarDays size={14}/> Your bill is ready to print or save as a PDF from your device.</div>
    </div>
    {notice && <div className="toast no-print" role="status" onAnimationEnd={() => {}}><Check size={15}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss notification"><X size={14}/></button></div>}
    {preview && <div className="modal-backdrop no-print" onMouseDown={e => { if (e.target === e.currentTarget) setPreview(false) }}><div className="preview-modal" role="dialog" aria-modal="true" aria-labelledby="preview-title"><div className="modal-header"><div><span className="eyebrow">RECEIPT REVIEW</span><h2 id="preview-title">Bill preview</h2><p>Review items and amounts before printing.</p></div><Button variant="ghost" size="icon" onClick={() => setPreview(false)} aria-label="Close preview"><X size={18}/></Button></div><div className="preview-summary"><div><span>Student</span><strong>{bill.studentName || 'Not entered'}</strong></div><div><span>Receipt</span><strong>{bill.receiptNo || 'Not set'}</strong></div><div><span>Date</span><strong>{dateLabel(bill.billDate)}</strong></div><div><span>Instrument</span><strong>{bill.instrument || 'Not selected'}</strong></div><div><span>Level</span><strong>{bill.level || 'Not selected'}</strong></div><div><span>Type of Class</span><strong>{bill.classType || 'Not selected'}</strong></div><div><span>Class Days / Batch</span><strong>{classSchedule || 'Not selected'}</strong></div><div><span>Class time</span><strong>{bill.startTime || bill.endTime ? `${bill.startTime || '—'} to ${bill.endTime || '—'}` : 'Not set'}</strong></div></div><div className="preview-list"><div className="preview-list-header"><span>FEE ITEM</span><span>QTY</span><span>RATE</span><span>AMOUNT</span></div>{bill.items.filter(i => i.description || i.rate).map(item => <div className="preview-list-row" key={item.id}><span>{item.description || '(No description entered)'}</span><span>{item.qty}</span><span>{optionalMoney(item.rate)}</span><strong>{optionalMoney(feeAmount(item))}</strong></div>)}{bill.items.every(i => !i.description && !i.rate) && <div className="preview-empty">No fee items added yet. Add an item and enter its rate to see it here.</div>}</div><div className="preview-totals"><div><span>Subtotal</span><strong>{optionalMoney(hasFeeAmount ? subtotal : '')}</strong></div><div><span>Discount</span><strong>{optionalMoney(bill.discount)}</strong></div><div><span>Total fee</span><strong>{optionalMoney(hasTotal ? total : '')}</strong></div><div><span>Paid</span><strong>{optionalMoney(bill.paid)}</strong></div><div className="preview-balance"><span>Balance due</span><strong>{optionalMoney(hasBalance ? balance : '')}</strong></div></div><div className="modal-actions"><Button variant="outline" onClick={() => setPreview(false)}>Back to edit</Button><Button variant="default" onClick={() => { setPreview(false); window.print() }}><Printer size={16}/> Print / Save PDF</Button></div></div></div>}
  </main>
}
