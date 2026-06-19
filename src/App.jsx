import { useRef, useState } from 'react'
import {
  Activity,
  BedDouble,
  BellRing,
  CalendarClock,
  CheckCheck,
  ClipboardCheck,
  ClipboardPlus,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  ShieldPlus,
  Siren,
  Stethoscope,
  Thermometer,
  UserRound,
  Users,
} from 'lucide-react'
import './App.css'

const BED_NUMBERS = Array.from({ length: 12 }, (_, index) => 101 + index)
const SHIFT_OPTIONS = ['Morning', 'Afternoon', 'Night', 'On Call']
const WARD_OPTIONS = ['Isolation A', 'Isolation B', 'Step-Down Unit', 'General Ward']

const roleTabs = [
  {
    id: 'admin',
    label: 'Admin',
    note: 'Scheduling, approvals, beds, nurse activity',
    icon: ShieldPlus,
    heroTitle: 'Run doctor cycles, access approvals, and ward oversight',
    heroCopy:
      'Assign shifts against patient demand, approve role access requests, keep beds mapped correctly, and review nurse follow-through across the isolation ward.',
    access: [
      'User access approvals',
      'Doctor duty cycle allocation',
      'Bed reassignment and availability',
      'Virus case outcome tracking',
      'Nurse visit and treatment visibility',
    ],
  },
  {
    id: 'nurse',
    label: 'Nursing Staff',
    note: 'Temperature checks, admission, emergency handoff',
    icon: HeartPulse,
    heroTitle: 'Handle bedside checks and move urgent updates quickly',
    heroCopy:
      'Use bed numbers for quick temperature checks, admit new patients, and alert the duty doctor when a patient needs immediate attention.',
    access: [
      'Emergency doctor notifications',
      'Bed-based temperature checks',
      'New patient admission',
      'Doctor discharge instructions',
    ],
  },
  {
    id: 'doctor',
    label: 'Doctor Duty Cycle',
    note: 'Symptoms, doctor checks, discharge decisions',
    icon: Stethoscope,
    heroTitle: 'Track symptoms, close reviews, and decide discharge',
    heroCopy:
      'Review patient symptoms by bed number, mark rounds complete, and act on automatic fever-free notifications from nursing data.',
    access: [
      'Symptom review by bed',
      'Doctor checked and unchecked status',
      'Discharge or continue-care decisions',
      'Automatic 3-day no-fever alerts',
    ],
  },
  {
    id: 'patient',
    label: 'Patient',
    note: 'Self-assessment and next step guidance',
    icon: UserRound,
    heroTitle: 'Check symptoms and understand the next step clearly',
    heroCopy:
      'Patients can self-assess symptoms and are hospitalized only when fever is prolonged for 3 or more days.',
    access: [
      'Self symptom assessment',
      'Clear hospitalization rule',
      'Immediate bed allotment if eligible',
      'Simple low-priority patient guidance',
    ],
  },
]

const initialDoctors = [
  {
    id: 'doc-1',
    name: 'Dr. Nandita Rao',
    specialty: 'Infectious Disease',
    shift: 'Morning',
    assignedWard: 'Isolation A',
    availability: 'Available',
    activePatients: 5,
  },
  {
    id: 'doc-2',
    name: 'Dr. Arjun Sen',
    specialty: 'Emergency Medicine',
    shift: 'Afternoon',
    assignedWard: 'Isolation B',
    availability: 'High demand',
    activePatients: 4,
  },
  {
    id: 'doc-3',
    name: 'Dr. Mehul Das',
    specialty: 'Pulmonary Care',
    shift: 'Night',
    assignedWard: 'Step-Down Unit',
    availability: 'Available',
    activePatients: 3,
  },
]

const initialPatients = [
  {
    id: 'pt-1',
    name: 'Asha Menon',
    age: 46,
    bed: 101,
    symptoms: ['Fever', 'Dry cough', 'Fatigue'],
    feverReadings: [100.8, 99.9, 99.1],
    status: 'Stable',
    virusCase: true,
    virusState: 'hospitalized',
    nurseVisits: 4,
    nurseTreated: true,
    temperatureChecked: true,
    doctorChecked: true,
    dischargeRecommended: false,
    feverDays: 4,
  },
  {
    id: 'pt-2',
    name: 'Rohan Iyer',
    age: 61,
    bed: 102,
    symptoms: ['High fever', 'Breathlessness', 'Body ache'],
    feverReadings: [102.2, 101.3, 100.7],
    status: 'Critical',
    virusCase: true,
    virusState: 'hospitalized',
    nurseVisits: 5,
    nurseTreated: false,
    temperatureChecked: false,
    doctorChecked: false,
    dischargeRecommended: false,
    feverDays: 6,
  },
  {
    id: 'pt-3',
    name: 'Meera Joseph',
    age: 35,
    bed: 103,
    symptoms: ['Low fever', 'Headache'],
    feverReadings: [99.1, 98.8, 98.7],
    status: 'Observation',
    virusCase: true,
    virusState: 'hospitalized',
    nurseVisits: 3,
    nurseTreated: true,
    temperatureChecked: true,
    doctorChecked: true,
    dischargeRecommended: true,
    feverDays: 3,
  },
  {
    id: 'pt-4',
    name: 'Kabir Ali',
    age: 52,
    bed: 104,
    symptoms: ['Fever', 'Sore throat'],
    feverReadings: [100.4, 99.6, 99.2],
    status: 'Recovering',
    virusCase: true,
    virusState: 'hospitalized',
    nurseVisits: 2,
    nurseTreated: true,
    temperatureChecked: true,
    doctorChecked: false,
    dischargeRecommended: false,
    feverDays: 5,
  },
  {
    id: 'pt-5',
    name: 'Sana Patel',
    age: 29,
    bed: null,
    symptoms: ['Fever', 'Cough'],
    feverReadings: [101.1, 99.3, 98.6],
    status: 'Recovered',
    virusCase: true,
    virusState: 'recovered',
    nurseVisits: 4,
    nurseTreated: true,
    temperatureChecked: true,
    doctorChecked: true,
    dischargeRecommended: true,
    feverDays: 4,
  },
  {
    id: 'pt-6',
    name: 'Harsh Kulkarni',
    age: 67,
    bed: null,
    symptoms: ['Fever', 'Severe breathlessness'],
    feverReadings: [103.4, 103.2, 102.8],
    status: 'Deceased',
    virusCase: true,
    virusState: 'deceased',
    nurseVisits: 6,
    nurseTreated: true,
    temperatureChecked: true,
    doctorChecked: true,
    dischargeRecommended: false,
    feverDays: 8,
  },
]

const initialAlerts = [
  {
    id: 'alert-1',
    bed: 102,
    patient: 'Rohan Iyer',
    message: 'Rapid breathing and fever spike reported to the duty doctor.',
    priority: 'high',
  },
]

const initialDecisionLog = [
  {
    id: 'decision-1',
    patient: 'Meera Joseph',
    bed: 103,
    decision: 'Discharge when final review is complete.',
  },
  {
    id: 'decision-2',
    patient: 'Rohan Iyer',
    bed: 102,
    decision: 'Continue hospitalization and monitor every shift.',
  },
]

const initialApprovedUsers = [
  {
    id: 'user-1',
    userId: 'admin.master',
    role: 'admin',
    status: 'approved',
  },
]

const activityTabsByRole = {
  admin: [
    { id: 'approvals', label: 'User Approvals' },
    { id: 'doctor-cycle', label: 'Doctor Cycle' },
    { id: 'beds', label: 'Beds' },
    { id: 'nurse-rounds', label: 'Nurse Rounds' },
    { id: 'case-outcomes', label: 'Case Outcomes' },
    { id: 'emergency-queue', label: 'Emergency Queue' },
  ],
  nurse: [
    { id: 'temperature', label: 'Temperature Check' },
    { id: 'emergency', label: 'Emergency Alert' },
    { id: 'admission', label: 'New Admission' },
    { id: 'discharge', label: 'Discharge Notices' },
    { id: 'bed-status', label: 'Bed Status' },
  ],
  doctor: [
    { id: 'alerts', label: 'No-Fever Alerts' },
    { id: 'review', label: 'Bed Review' },
    { id: 'patients', label: 'All Patients' },
  ],
  patient: [
    { id: 'assessment', label: 'Self Assessment' },
  ],
}

function isHospitalized(patient) {
  return patient.virusState === 'hospitalized'
}

function hasNoFeverForThreeDays(patient) {
  return (
    patient.feverReadings.length >= 3 &&
    patient.feverReadings.slice(-3).every((reading) => reading < 99.5)
  )
}

function getOpenBeds(patients) {
  return BED_NUMBERS.filter(
    (bed) => !patients.some((patient) => isHospitalized(patient) && patient.bed === bed),
  )
}

function formatTemperature(reading) {
  return `${reading.toFixed(1)} F`
}

function normalizeUserId(userId) {
  return userId.trim().toLowerCase()
}

function buildDisplayNameFromUserId(userId) {
  const cleanedParts = normalizeUserId(userId)
    .split(/[._-]+/)
    .filter(Boolean)
    .filter((part, index) => !(index === 0 && (part === 'doctor' || part === 'dr')))

  const formattedName = cleanedParts
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(' ')

  return formattedName || 'New Doctor'
}

function buildDoctorProfileFromUserId(userId, sequence) {
  return {
    id: `doc-${sequence}`,
    name: `Dr. ${buildDisplayNameFromUserId(userId)}`,
    specialty: 'General Medicine',
    shift: 'Unassigned',
    assignedWard: 'Awaiting Admin Assignment',
    availability: 'Pending Schedule',
    activePatients: 0,
  }
}

function getUserIdValidationMessage(userId) {
  const normalizedUserId = normalizeUserId(userId)

  if (!normalizedUserId) {
    return 'User ID cannot be empty.'
  }

  if (normalizedUserId.length < 4 || normalizedUserId.length > 32) {
    return 'User ID must be between 4 and 32 characters.'
  }

  if (!/^[a-z0-9._-]+$/.test(normalizedUserId)) {
    return 'Use only lowercase letters, numbers, dots, underscores, or hyphens.'
  }

  if (
    /(select|union|insert|delete|drop|update|alter|exec|--|\/\*|\*\/|;|'|"|=)/i.test(
      normalizedUserId,
    )
  ) {
    return 'Suspicious login text is not allowed.'
  }

  return ''
}

function StatusPill({ tone = 'neutral', children }) {
  return <span className={`status-pill ${tone}`}>{children}</span>
}

function MetricCard({ icon: Icon, label, value, detail, tone = 'teal' }) {
  return (
    <article className={`metric-card ${tone}`}>
      <div className="metric-icon">
        <Icon size={18} />
      </div>
      <div>
        <p className="metric-label">{label}</p>
        <strong className="metric-value">{value}</strong>
        <p className="metric-detail">{detail}</p>
      </div>
    </article>
  )
}

function ToastStack({ toasts }) {
  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <article key={toast.id} className={`toast-card ${toast.tone}`}>
          <strong>{toast.title}</strong>
          <p>{toast.message}</p>
        </article>
      ))}
    </div>
  )
}

function LoginScreen({
  requestForm,
  signInUserId,
  requestError,
  signInError,
  showApprovedSignIn,
  onRequestChange,
  onSignInChange,
  onSubmitRequest,
  onSubmitSignIn,
  onToggleApprovedSignIn,
}) {
  const selectedRole = roleTabs.find((role) => role.id === requestForm.role) ?? roleTabs[0]

  return (
    <div className="login-shell">
      <section className="login-card">
        <div className="login-hero">
          <div className="brand-block">
            <div className="brand-mark">
              <Activity size={20} />
            </div>
            <div>
              <p className="eyebrow">Hospital Management System</p>
              <h1>CareFlow</h1>
            </div>
          </div>

          <div>
            <h2>Create a user ID, request a role, and sign in after admin approval</h2>
            <p className="hero-copy">
              Access requests are role-based. Admin approval is required before any new user can
              open a workspace.
            </p>
          </div>
        </div>

        <div className="login-simple-grid">
          <section className="tool-panel">
            <div className="panel-title">
              <Users size={18} />
              <h4>New user registration</h4>
            </div>

            <form className="stack-form" onSubmit={onSubmitRequest}>
              <label>
                <span>Username</span>
                <input
                  type="text"
                  value={requestForm.userId}
                  onChange={(event) => onRequestChange('userId', event.target.value)}
                  placeholder="example: nurse.leena"
                  required
                  minLength="4"
                  maxLength="32"
                  pattern="[a-z0-9._-]+"
                  aria-invalid={Boolean(requestError)}
                />
              </label>
              {requestError && <p className="field-error">{requestError}</p>}

              <label>
                <span>Select role type</span>
                <select
                  value={requestForm.role}
                  onChange={(event) => onRequestChange('role', event.target.value)}
                >
                  {roleTabs.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="login-selection">
                <p className="eyebrow">Selected role</p>
                <strong>{selectedRole.label}</strong>
                <p>{selectedRole.note}</p>
              </div>

              <button type="submit" className="primary-button">
                Submit registration
              </button>
            </form>
          </section>
        </div>

        <section className="login-secondary">
          <button
            type="button"
            className="ghost-button"
            onClick={onToggleApprovedSignIn}
          >
            <ShieldPlus size={16} />
            <span>{showApprovedSignIn ? 'Hide approved sign in' : 'Approved user sign in'}</span>
          </button>

          {showApprovedSignIn && (
            <div className="login-signin-panel">
              <form className="stack-form" onSubmit={onSubmitSignIn}>
                <label>
                  <span>User ID</span>
                  <input
                    type="text"
                    value={signInUserId}
                    onChange={(event) => onSignInChange(event.target.value)}
                    placeholder="Enter approved user ID"
                    required
                    minLength="4"
                    maxLength="32"
                    pattern="[a-z0-9._-]+"
                    aria-invalid={Boolean(signInError)}
                  />
                </label>
                {signInError && <p className="field-error">{signInError}</p>}

                <button type="submit" className="primary-button">
                  Sign in
                </button>
              </form>

              <article className="mini-card">
                <strong>Admin starter account</strong>
                <p>`admin.master` can sign in immediately to review registrations.</p>
              </article>
            </div>
          )}
        </section>
      </section>
    </div>
  )
}

function App() {
  const [activeRole, setActiveRole] = useState('admin')
  const [currentUser, setCurrentUser] = useState(null)
  const [toasts, setToasts] = useState([])
  const toastIdRef = useRef(0)
  const requestIdRef = useRef(0)
  const userIdRef = useRef(initialApprovedUsers.length)
  const [approvedUsers, setApprovedUsers] = useState(initialApprovedUsers)
  const [accessRequests, setAccessRequests] = useState([])
  const [requestForm, setRequestForm] = useState({
    userId: '',
    role: 'nurse',
  })
  const [signInUserId, setSignInUserId] = useState('')
  const [showApprovedSignIn, setShowApprovedSignIn] = useState(false)
  const [doctors, setDoctors] = useState(initialDoctors)
  const [patients, setPatients] = useState(initialPatients)
  const [alerts, setAlerts] = useState(initialAlerts)
  const [decisionLog, setDecisionLog] = useState(initialDecisionLog)
  const [nurseBedAccess, setNurseBedAccess] = useState(true)
  const [activeActivityByRole, setActiveActivityByRole] = useState({
    admin: 'approvals',
    nurse: 'temperature',
    doctor: 'alerts',
    patient: 'assessment',
  })
  const [adminAssignment, setAdminAssignment] = useState({
    doctorId: initialDoctors[0].id,
    shift: 'Night',
    wardNeed: 'Isolation B',
  })
  const [adminBedMove, setAdminBedMove] = useState({
    patientId: 'pt-4',
    bed: 105,
  })
  const [temperatureForm, setTemperatureForm] = useState({
    bed: '101',
    reading: '98.8',
  })
  const [emergencyForm, setEmergencyForm] = useState({
    bed: '102',
    message: 'Oxygen saturation dipped during rounds.',
  })
  const [nurseAdmission, setNurseAdmission] = useState({
    name: '',
    age: '37',
    feverDays: '3',
    symptoms: 'Fever, cough, body ache',
    preferredBed: 'auto',
  })
  const [doctorReviewBed, setDoctorReviewBed] = useState('101')
  const [selfAssessment, setSelfAssessment] = useState({
    name: '',
    feverDays: '2',
    cough: true,
    breathlessness: false,
    fatigue: true,
  })
  const [assessmentResult, setAssessmentResult] = useState(null)

  function dismissToast(toastId) {
    setToasts((currentToasts) =>
      currentToasts.filter((toast) => toast.id !== toastId),
    )
  }

  function pushToast(title, message, tone = 'teal') {
    toastIdRef.current += 1
    const toastId = `toast-${toastIdRef.current}`
    const nextToast = {
      id: toastId,
      title,
      message,
      tone,
    }

    setToasts((currentToasts) => [...currentToasts.slice(-3), nextToast])
    window.setTimeout(() => {
      dismissToast(toastId)
    }, 2600)
  }

  const currentRole = roleTabs.find((role) => role.id === activeRole) ?? roleTabs[0]
  const CurrentRoleIcon = currentRole.icon
  const currentActivity = activeActivityByRole[activeRole]
  const pendingRequests = accessRequests.filter((request) => request.status === 'pending')
  const declinedRequests = accessRequests.filter((request) => request.status === 'declined')
  const requestError = getUserIdValidationMessage(requestForm.userId)
  const signInError = getUserIdValidationMessage(signInUserId)

  const activePatients = patients
    .filter((patient) => isHospitalized(patient))
    .sort((left, right) => left.bed - right.bed)
  const openBeds = getOpenBeds(patients)
  const virusCases = patients.filter((patient) => patient.virusCase)
  const hospitalizedCount = virusCases.filter(
    (patient) => patient.virusState === 'hospitalized',
  ).length
  const recoveredCount = virusCases.filter(
    (patient) => patient.virusState === 'recovered',
  ).length
  const deceasedCount = virusCases.filter(
    (patient) => patient.virusState === 'deceased',
  ).length
  const noFeverNotifications = activePatients.filter(hasNoFeverForThreeDays)
  const activeDoctorCount = doctors.filter(
    (doctor) => doctor.availability !== 'Off duty',
  ).length
  const occupancyRate = `${Math.round((activePatients.length / BED_NUMBERS.length) * 100)}%`
  const pendingTemperatureChecks = activePatients.filter(
    (patient) => !patient.temperatureChecked,
  ).length
  const pendingDoctorChecks = activePatients.filter(
    (patient) => !patient.doctorChecked,
  ).length
  const dischargeReadyCount = activePatients.filter(
    (patient) => patient.dischargeRecommended,
  ).length
  const selectedDoctorReview = activePatients.find(
    (patient) => patient.bed === Number(doctorReviewBed),
  )

  const metricsByRole = {
    admin: [
      {
        icon: Users,
        label: 'Pending approvals',
        value: String(pendingRequests.length),
        detail: `${approvedUsers.length} users already approved`,
        tone: 'teal',
      },
      {
        icon: Activity,
        label: 'Virus case outcomes',
        value: `${hospitalizedCount} active`,
        detail: `${recoveredCount} recovered, ${deceasedCount} deceased cases logged`,
        tone: 'amber',
      },
      {
        icon: BedDouble,
        label: 'Beds in use',
        value: `${activePatients.length}/${BED_NUMBERS.length}`,
        detail: `${openBeds.length} beds still available for admission`,
        tone: 'sage',
      },
      {
        icon: BellRing,
        label: 'Doctor notifications',
        value: String(noFeverNotifications.length),
        detail: 'Patients without fever for 3 full days',
        tone: 'rose',
      },
    ],
    nurse: [
      {
        icon: BedDouble,
        label: 'Beds in use',
        value: `${activePatients.length}/${BED_NUMBERS.length}`,
        detail: `${openBeds.length} open beds ready for admission`,
        tone: 'teal',
      },
      {
        icon: Thermometer,
        label: 'Pending temp checks',
        value: String(pendingTemperatureChecks),
        detail: 'Patients still waiting for a fresh bedside reading',
        tone: 'amber',
      },
      {
        icon: Siren,
        label: 'Emergency queue',
        value: String(alerts.length),
        detail: 'Urgent handoffs already sent to the doctor',
        tone: 'rose',
      },
      {
        icon: ClipboardCheck,
        label: 'Discharge notices',
        value: String(dischargeReadyCount),
        detail: 'Patients already marked ready by doctor review',
        tone: 'sage',
      },
    ],
    doctor: [
      {
        icon: BedDouble,
        label: 'Beds in use',
        value: `${activePatients.length}/${BED_NUMBERS.length}`,
        detail: `${openBeds.length} beds still open in the isolation ward`,
        tone: 'teal',
      },
      {
        icon: Stethoscope,
        label: 'Pending doctor checks',
        value: String(pendingDoctorChecks),
        detail: 'Admitted patients still waiting on doctor review',
        tone: 'amber',
      },
      {
        icon: BellRing,
        label: 'Fever-free alerts',
        value: String(noFeverNotifications.length),
        detail: 'Patients who may now be ready for discharge review',
        tone: 'rose',
      },
      {
        icon: CalendarClock,
        label: 'Doctors on cycle',
        value: String(activeDoctorCount),
        detail: 'Current doctors available across duty shifts',
        tone: 'sage',
      },
    ],
    patient: [
      {
        icon: HeartPulse,
        label: 'Hospitalization rule',
        value: '3+ fever days',
        detail: 'Hospitalization is allowed only after prolonged fever',
        tone: 'teal',
      },
      {
        icon: BedDouble,
        label: 'Beds currently open',
        value: String(openBeds.length),
        detail: 'Available beds for eligible patient admission',
        tone: 'sage',
      },
      {
        icon: BellRing,
        label: 'Assessment status',
        value: assessmentResult?.title ?? 'Waiting',
        detail: assessmentResult?.detail ?? 'Complete the symptom check to get guidance.',
        tone: assessmentResult?.tone ?? 'amber',
      },
      {
        icon: LayoutDashboard,
        label: 'Active ward occupancy',
        value: occupancyRate,
        detail: 'Current bed use in the active hospital ward',
        tone: 'rose',
      },
    ],
  }

  function handleRequestFormChange(field, value) {
    setRequestForm((current) => ({
      ...current,
      [field]: value,
    }))
  }

  function handleActivitySelect(activityId) {
    setActiveActivityByRole((current) => ({
      ...current,
      [activeRole]: activityId,
    }))
  }

  function handleAccessRequest(event) {
    event.preventDefault()

    const normalizedUserId = normalizeUserId(requestForm.userId)

    if (requestError) {
      pushToast('Invalid user ID', requestError, 'amber')
      return
    }

    const approvedMatch = approvedUsers.some((user) => user.userId === normalizedUserId)
    const requestMatch = accessRequests.find((request) => request.userId === normalizedUserId)

    if (approvedMatch) {
      pushToast('Already approved', `${normalizedUserId} is already approved for sign-in.`, 'sage')
      return
    }

    if (requestMatch?.status === 'pending') {
      pushToast('Already pending', `${normalizedUserId} is already waiting for admin approval.`, 'amber')
      return
    }

    requestIdRef.current += 1

    const requestedRole = roleTabs.find((role) => role.id === requestForm.role)

    setAccessRequests((currentRequests) => [
      {
        id: `request-${requestIdRef.current}`,
        userId: normalizedUserId,
        role: requestForm.role,
        status: 'pending',
      },
      ...currentRequests.filter((request) => request.userId !== normalizedUserId),
    ])

    setRequestForm({
      userId: '',
      role: requestForm.role,
    })

    pushToast(
      'Request submitted',
      `${normalizedUserId} requested ${requestedRole?.label ?? 'role'} access.`,
      'teal',
    )
  }

  function handleSignIn(event) {
    event.preventDefault()

    const normalizedUserId = normalizeUserId(signInUserId)

    if (signInError) {
      pushToast('Invalid sign-in', signInError, 'amber')
      return
    }

    const approvedUser = approvedUsers.find((user) => user.userId === normalizedUserId)

    if (approvedUser) {
      const role = roleTabs.find((item) => item.id === approvedUser.role)
      setCurrentUser(approvedUser)
      setActiveRole(approvedUser.role)
      setSignInUserId('')
      pushToast('Access granted', `Signed in as ${approvedUser.userId}.`, 'teal')

      if (role) {
        pushToast('Workspace ready', `${role.label} access loaded successfully.`, 'sage')
      }
      return
    }

    const pendingRequest = accessRequests.find((request) => request.userId === normalizedUserId)

    if (pendingRequest?.status === 'pending') {
      pushToast('Approval pending', `${normalizedUserId} is still waiting for admin approval.`, 'amber')
      return
    }

    if (pendingRequest?.status === 'declined') {
      pushToast('Request declined', `${normalizedUserId} was not approved by admin.`, 'rose')
      return
    }

    pushToast('No approved access', `${normalizedUserId} does not have an approved account yet.`, 'amber')
  }

  function handleSwitchRole() {
    if (currentUser) {
      pushToast('Signed out', `${currentUser.userId} has signed out.`, 'amber')
    }
    setCurrentUser(null)
  }

  function handleApproveRequest(requestId) {
    const request = accessRequests.find((item) => item.id === requestId)

    if (!request) {
      pushToast('Approval blocked', 'That request is no longer available.', 'amber')
      return
    }

    userIdRef.current += 1

    setApprovedUsers((currentUsers) => [
      {
        id: `user-${userIdRef.current}`,
        userId: request.userId,
        role: request.role,
        status: 'approved',
      },
      ...currentUsers,
    ])
    setAccessRequests((currentRequests) =>
      currentRequests.filter((item) => item.id !== requestId),
    )

    if (request.role === 'doctor') {
      setDoctors((currentDoctors) => {
        const existingDoctor = currentDoctors.some(
          (doctor) => normalizeUserId(doctor.name) === normalizeUserId(request.userId),
        )

        if (existingDoctor) {
          return currentDoctors
        }

        return [
          ...currentDoctors,
          buildDoctorProfileFromUserId(request.userId, userIdRef.current),
        ]
      })
    }

    pushToast(
      'Access approved',
      `${request.userId} can now sign in as ${roleTabs.find((role) => role.id === request.role)?.label}.`,
      'teal',
    )

    if (request.role === 'doctor') {
      pushToast(
        'Doctor added to roster',
        `${request.userId} is now available in the Doctor Cycle activity for duty assignment.`,
        'sage',
      )
    }
  }

  function handleDeclineRequest(requestId) {
    const request = accessRequests.find((item) => item.id === requestId)

    if (!request) {
      pushToast('Decline blocked', 'That request is no longer available.', 'amber')
      return
    }

    setAccessRequests((currentRequests) =>
      currentRequests.map((item) =>
        item.id === requestId ? { ...item, status: 'declined' } : item,
      ),
    )

    pushToast('Request declined', `${request.userId} was not approved.`, 'rose')
  }

  function handleDoctorSchedule(event) {
    event.preventDefault()

    const targetDoctor = doctors.find((doctor) => doctor.id === adminAssignment.doctorId)

    setDoctors((currentDoctors) =>
      currentDoctors.map((doctor) =>
        doctor.id === adminAssignment.doctorId
          ? {
              ...doctor,
              shift: adminAssignment.shift,
              assignedWard: adminAssignment.wardNeed,
              availability: 'Scheduled',
            }
          : doctor,
      ),
    )

    if (targetDoctor) {
      pushToast(
        'Duty updated',
        `${targetDoctor.name} moved to the ${adminAssignment.shift} shift for ${adminAssignment.wardNeed}.`,
        'teal',
      )
    }
  }

  function handleBedMove(event) {
    event.preventDefault()

    const targetPatient = activePatients.find(
      (patient) => patient.id === adminBedMove.patientId,
    )

    if (!targetPatient) {
      pushToast('Move blocked', 'Select an admitted patient before changing beds.', 'amber')
      return
    }

    if (openBeds.length === 0) {
      pushToast('No open beds', 'A bed can be reassigned once one becomes available.', 'amber')
      return
    }

    setPatients((currentPatients) =>
      currentPatients.map((patient) =>
        patient.id === adminBedMove.patientId
          ? { ...patient, bed: Number(adminBedMove.bed) }
          : patient,
      ),
    )

    pushToast(
      'Bed reassigned',
      `${targetPatient.name} has been moved to bed ${adminBedMove.bed}.`,
      'teal',
    )
  }

  function handleTemperatureSubmit(event) {
    event.preventDefault()

    const targetBed = Number(temperatureForm.bed)
    const reading = Number(temperatureForm.reading)
    const patient = activePatients.find((currentPatient) => currentPatient.bed === targetBed)

    if (!patient) {
      pushToast('Check blocked', 'No admitted patient is mapped to that bed number.', 'amber')
      return
    }

    setPatients((currentPatients) =>
      currentPatients.map((currentPatient) =>
        currentPatient.bed === targetBed
          ? {
              ...currentPatient,
              feverReadings: [...currentPatient.feverReadings.slice(-2), reading],
              temperatureChecked: true,
              nurseVisits: currentPatient.nurseVisits + 1,
              nurseTreated: true,
              status: reading >= 101 ? 'Critical' : currentPatient.status,
            }
          : currentPatient,
      ),
    )

    pushToast(
      'Temperature saved',
      `${patient.name} was updated with a temperature of ${formatTemperature(reading)}.`,
      reading >= 101 ? 'rose' : 'teal',
    )
  }

  function handleEmergencySubmit(event) {
    event.preventDefault()

    const patient = activePatients.find(
      (currentPatient) => currentPatient.bed === Number(emergencyForm.bed),
    )

    if (!patient) {
      pushToast('Alert blocked', 'Choose a current patient bed before sending the alert.', 'amber')
      return
    }

    setAlerts((currentAlerts) => [
      {
        id: `alert-${Date.now()}`,
        bed: patient.bed,
        patient: patient.name,
        message: emergencyForm.message,
        priority: 'high',
      },
      ...currentAlerts,
    ])

    pushToast(
      'Doctor alerted',
      `Emergency sent for ${patient.name} at bed ${patient.bed}.`,
      'rose',
    )
  }

  function handleNurseAdmission(event) {
    event.preventDefault()

    const requestedBed =
      !nurseBedAccess || nurseAdmission.preferredBed === 'auto'
        ? openBeds[0]
        : Number(nurseAdmission.preferredBed)

    if (!requestedBed) {
      pushToast('Admission blocked', 'No open beds are available right now.', 'amber')
      return
    }

    const patientName = nurseAdmission.name || 'New Admission'

    setPatients((currentPatients) => [
      {
        id: `pt-${Date.now()}`,
        name: patientName,
        age: Number(nurseAdmission.age),
        bed: requestedBed,
        symptoms: nurseAdmission.symptoms
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        feverReadings: [100.6, 100.2, 99.9],
        status: 'Observation',
        virusCase: true,
        virusState: 'hospitalized',
        nurseVisits: 1,
        nurseTreated: false,
        temperatureChecked: false,
        doctorChecked: false,
        dischargeRecommended: false,
        feverDays: Number(nurseAdmission.feverDays),
      },
      ...currentPatients,
    ])

    setNurseAdmission({
      name: '',
      age: '37',
      feverDays: '3',
      symptoms: 'Fever, cough, body ache',
      preferredBed: 'auto',
    })

    pushToast(
      'Patient admitted',
      `${patientName} has been admitted and assigned to bed ${requestedBed}.`,
      'teal',
    )
  }

  function handleDoctorChecked(patientId) {
    const patient = activePatients.find((currentPatient) => currentPatient.id === patientId)

    if (!patient) {
      pushToast('Review blocked', 'Select a patient before updating doctor status.', 'amber')
      return
    }

    const nextCheckedState = !patient.doctorChecked

    setPatients((currentPatients) =>
      currentPatients.map((currentPatient) =>
        currentPatient.id === patientId
          ? { ...currentPatient, doctorChecked: nextCheckedState }
          : currentPatient,
      ),
    )

    pushToast(
      'Doctor round updated',
      `${patient.name} is now marked ${nextCheckedState ? 'checked' : 'unchecked'}.`,
      nextCheckedState ? 'teal' : 'amber',
    )
  }

  function handleDoctorDecision(patientId, shouldDischarge) {
    const patient = activePatients.find((currentPatient) => currentPatient.id === patientId)

    if (!patient) {
      pushToast('Decision blocked', 'Select a patient before recording a decision.', 'amber')
      return
    }

    setPatients((currentPatients) =>
      currentPatients.map((currentPatient) =>
        currentPatient.id === patientId
          ? {
              ...currentPatient,
              dischargeRecommended: shouldDischarge,
              status: shouldDischarge ? 'Discharge Ready' : 'Continue Care',
              doctorChecked: true,
            }
          : currentPatient,
      ),
    )

    setDecisionLog((currentLog) => [
      {
        id: `decision-${Date.now()}`,
        patient: patient.name,
        bed: patient.bed,
        decision: shouldDischarge
          ? 'Discharge approved after doctor review.'
          : 'Continue hospitalization and monitor next shift.',
      },
      ...currentLog,
    ])

    pushToast(
      shouldDischarge ? 'Discharge approved' : 'Care continued',
      shouldDischarge
        ? `${patient.name} has been marked ready for discharge.`
        : `${patient.name} remains admitted for further observation.`,
      shouldDischarge ? 'sage' : 'rose',
    )
  }

  function handleSelfAssessmentSubmit(event) {
    event.preventDefault()

    const feverDays = Number(selfAssessment.feverDays)
    const patientName = selfAssessment.name || 'Patient'
    const symptoms = [
      selfAssessment.cough ? 'Cough' : null,
      selfAssessment.breathlessness ? 'Breathlessness' : null,
      selfAssessment.fatigue ? 'Fatigue' : null,
    ].filter(Boolean)

    if (feverDays >= 3) {
      const assignedBed = openBeds[0]

      if (!assignedBed) {
        setAssessmentResult({
          tone: 'amber',
          title: 'Hospitalization needed',
          detail:
            'All isolation beds are occupied right now. The patient should wait for admin allocation.',
        })
        pushToast(
          'Bed wait required',
          'The patient is eligible, but all current isolation beds are full.',
          'amber',
        )
        return
      }

      setPatients((currentPatients) => [
        {
          id: `pt-${Date.now()}`,
          name: patientName,
          age: 30,
          bed: assignedBed,
          symptoms: ['Prolonged fever', ...symptoms],
          feverReadings: [100.9, 100.2, 99.8],
          status: 'Observation',
          virusCase: true,
          virusState: 'hospitalized',
          nurseVisits: 0,
          nurseTreated: false,
          temperatureChecked: false,
          doctorChecked: false,
          dischargeRecommended: false,
          feverDays,
        },
        ...currentPatients,
      ])

      setAssessmentResult({
        tone: 'teal',
        title: 'Bed allotted',
        detail: `${patientName} has prolonged fever and is allotted bed ${assignedBed}.`,
      })

      pushToast(
        'Assessment complete',
        `${patientName} qualifies for hospitalization and has been allotted bed ${assignedBed}.`,
        'teal',
      )
      return
    }

    setAssessmentResult({
      tone: 'sage',
      title: 'Home monitoring advised',
      detail: 'Hospitalization is not advised unless the fever becomes prolonged for 3 or more days.',
    })

    pushToast(
      'Assessment complete',
      'Hospitalization is not advised yet. Continue monitoring symptoms at home.',
      'sage',
    )
  }

  if (!currentUser) {
    return (
      <>
        <LoginScreen
          requestForm={requestForm}
          signInUserId={signInUserId}
          requestError={requestError}
          signInError={signInError}
          showApprovedSignIn={showApprovedSignIn}
          onRequestChange={handleRequestFormChange}
          onSignInChange={setSignInUserId}
          onSubmitRequest={handleAccessRequest}
          onSubmitSignIn={handleSignIn}
          onToggleApprovedSignIn={() =>
            setShowApprovedSignIn((current) => !current)
          }
        />
        <ToastStack toasts={toasts} />
      </>
    )
  }

  return (
    <>
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand-block">
            <div className="brand-mark">
              <Activity size={20} />
            </div>
            <div>
              <p className="eyebrow">Hospital Management System</p>
              <h1>CareFlow</h1>
            </div>
          </div>

          <section className="current-role-card">
            <div className="current-role-top">
              <div className="login-role-icon">
                <CurrentRoleIcon size={18} />
              </div>
              <StatusPill tone="teal">{currentRole.label}</StatusPill>
            </div>
            <strong>{currentUser.userId}</strong>
            <p>{currentRole.note}</p>
          </section>

          <div className="support-band">
            <p className="support-label">Live hospital state</p>
            <div className="support-stats">
              <span>{activePatients.length} active patients</span>
              <span>{openBeds.length} open beds</span>
              <span>{alerts.length} emergency alerts</span>
            </div>
          </div>

          <div className="sidebar-actions">
            <button type="button" className="ghost-button" onClick={handleSwitchRole}>
              <LogOut size={16} />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        <main className="dashboard">
          <header className="hero-band">
            <div>
              <p className="eyebrow">Role-specific workspace</p>
              <h2>{currentRole.heroTitle}</h2>
              <p className="hero-copy">{currentRole.heroCopy}</p>
            </div>

            <div className="hero-summary">
              <span>Signed in as {currentUser.userId}</span>
              <span>Occupancy {occupancyRate}</span>
              <span>{alerts.length} active alerts</span>
            </div>
          </header>

          <section className="metrics-grid">
            {metricsByRole[activeRole].map((metric) => (
              <MetricCard
                key={metric.label}
                icon={metric.icon}
                label={metric.label}
                value={metric.value}
                detail={metric.detail}
                tone={metric.tone}
              />
            ))}
          </section>

          <nav className="activity-nav" aria-label={`${currentRole.label} activities`}>
            {activityTabsByRole[activeRole].map((activity) => (
              <button
                key={activity.id}
                type="button"
                className={`activity-tab ${currentActivity === activity.id ? 'active' : ''}`}
                onClick={() => handleActivitySelect(activity.id)}
              >
                {activity.label}
              </button>
            ))}
          </nav>

          {activeRole === 'admin' && (
            <section className="role-panel">
              <div className="section-head">
                <div>
                  <p className="eyebrow">Admin overview</p>
                  <h3>User approvals, doctor work cycle, bed allocation, and ward tracking</h3>
                </div>
                <label className="inline-toggle">
                  <input
                    type="checkbox"
                    checked={nurseBedAccess}
                    onChange={() => {
                      const nextValue = !nurseBedAccess
                      setNurseBedAccess(nextValue)
                      setNurseAdmission((current) => ({
                        ...current,
                        preferredBed: 'auto',
                      }))
                      pushToast(
                        'Bed permission updated',
                        `Nurse bed allocation is now ${nextValue ? 'enabled' : 'disabled'}.`,
                        nextValue ? 'teal' : 'amber',
                      )
                    }}
                  />
                  <span>Allow nurses to allocate bed numbers</span>
                </label>
              </div>

              {currentActivity === 'approvals' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <Users size={18} />
                    <h4>User access approvals</h4>
                  </div>

                  <div className="alert-stack">
                    {pendingRequests.length === 0 && (
                      <article className="alert-row quiet">
                        <p>No pending access requests right now.</p>
                      </article>
                    )}

                    {pendingRequests.map((request) => (
                      <article key={request.id} className="request-card">
                        <div>
                          <strong>{request.userId}</strong>
                          <p>
                            Requested role:{' '}
                            {roleTabs.find((role) => role.id === request.role)?.label}
                          </p>
                        </div>
                        <div className="action-row">
                          <button
                            type="button"
                            className="secondary-button"
                            onClick={() => handleApproveRequest(request.id)}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            className="ghost-button"
                            onClick={() => handleDeclineRequest(request.id)}
                          >
                            Decline
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>

                  {declinedRequests.length > 0 && (
                    <div className="mini-meta-list">
                      {declinedRequests.slice(0, 3).map((request) => (
                        <article key={request.id} className="mini-card">
                          <strong>{request.userId}</strong>
                          <p>Declined for {roleTabs.find((role) => role.id === request.role)?.label}</p>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {currentActivity === 'doctor-cycle' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <CalendarClock size={18} />
                    <h4>Doctor duty cycle</h4>
                  </div>

                  <form className="stack-form" onSubmit={handleDoctorSchedule}>
                    <label>
                      <span>Doctor</span>
                      <select
                        value={adminAssignment.doctorId}
                        onChange={(event) =>
                          setAdminAssignment((current) => ({
                            ...current,
                            doctorId: event.target.value,
                          }))
                        }
                      >
                        {doctors.map((doctor) => (
                          <option key={doctor.id} value={doctor.id}>
                            {doctor.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      <span>Shift</span>
                      <select
                        value={adminAssignment.shift}
                        onChange={(event) =>
                          setAdminAssignment((current) => ({
                            ...current,
                            shift: event.target.value,
                          }))
                        }
                      >
                        {SHIFT_OPTIONS.map((shift) => (
                          <option key={shift} value={shift}>
                            {shift}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      <span>Patient need area</span>
                      <select
                        value={adminAssignment.wardNeed}
                        onChange={(event) =>
                          setAdminAssignment((current) => ({
                            ...current,
                            wardNeed: event.target.value,
                          }))
                        }
                      >
                        {WARD_OPTIONS.map((ward) => (
                          <option key={ward} value={ward}>
                            {ward}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button type="submit" className="primary-button">
                      Update duty allocation
                    </button>
                  </form>

                  <div className="doctor-list">
                    {doctors.map((doctor) => (
                      <article key={doctor.id} className="mini-card">
                        <div>
                          <strong>{doctor.name}</strong>
                          <p>{doctor.specialty}</p>
                        </div>
                        <div className="mini-meta">
                          <StatusPill tone="teal">{doctor.shift}</StatusPill>
                          <span>{doctor.assignedWard}</span>
                          <span>{doctor.activePatients} active patients</span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {currentActivity === 'beds' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <BedDouble size={18} />
                    <h4>Bed allocation and availability</h4>
                  </div>

                  <div className="bed-grid">
                    {BED_NUMBERS.map((bed) => {
                      const patient = activePatients.find(
                        (currentPatient) => currentPatient.bed === bed,
                      )

                      return (
                        <article
                          key={bed}
                          className={`bed-tile ${patient ? 'occupied' : 'open'}`}
                        >
                          <span>Bed {bed}</span>
                          <strong>{patient ? patient.name : 'Open bed'}</strong>
                          <small>{patient ? patient.status : 'Ready for admission'}</small>
                        </article>
                      )
                    })}
                  </div>

                  <form className="stack-form compact" onSubmit={handleBedMove}>
                    <label>
                      <span>Move patient</span>
                      <select
                        value={adminBedMove.patientId}
                        onChange={(event) =>
                          setAdminBedMove((current) => ({
                            ...current,
                            patientId: event.target.value,
                          }))
                        }
                      >
                        {activePatients.map((patient) => (
                          <option key={patient.id} value={patient.id}>
                            {patient.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      <span>Assign open bed</span>
                      <select
                        value={String(adminBedMove.bed)}
                        onChange={(event) =>
                          setAdminBedMove((current) => ({
                            ...current,
                            bed: Number(event.target.value),
                          }))
                        }
                      >
                        {openBeds.length === 0 ? (
                          <option value="">No open beds</option>
                        ) : (
                          openBeds.map((bed) => (
                            <option key={bed} value={bed}>
                              Bed {bed}
                            </option>
                          ))
                        )}
                      </select>
                    </label>

                    <button
                      type="submit"
                      className="secondary-button"
                      disabled={openBeds.length === 0}
                    >
                      Reassign bed
                    </button>
                  </form>
                </section>
              )}

              {currentActivity === 'nurse-rounds' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <ClipboardCheck size={18} />
                    <h4>Nurse visit overview</h4>
                  </div>

                  <div className="table-shell">
                    <table>
                      <thead>
                        <tr>
                          <th>Bed</th>
                          <th>Patient</th>
                          <th>Visits</th>
                          <th>Temp checked</th>
                          <th>Treated</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activePatients.map((patient) => (
                          <tr key={patient.id}>
                            <td>{patient.bed}</td>
                            <td>{patient.name}</td>
                            <td>{patient.nurseVisits}</td>
                            <td>
                              <StatusPill tone={patient.temperatureChecked ? 'teal' : 'amber'}>
                                {patient.temperatureChecked ? 'Checked' : 'Pending'}
                              </StatusPill>
                            </td>
                            <td>
                              <StatusPill tone={patient.nurseTreated ? 'sage' : 'rose'}>
                                {patient.nurseTreated ? 'Treated' : 'Not treated'}
                              </StatusPill>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </section>
              )}

              {currentActivity === 'case-outcomes' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <Activity size={18} />
                    <h4>Virus case outcomes</h4>
                  </div>

                  <div className="content-grid two-up compact-grid">
                    <article className="mini-card">
                      <strong>{hospitalizedCount}</strong>
                      <p>Currently hospitalized</p>
                    </article>
                    <article className="mini-card">
                      <strong>{recoveredCount}</strong>
                      <p>Recovered patients</p>
                    </article>
                    <article className="mini-card">
                      <strong>{deceasedCount}</strong>
                      <p>Deceased virus cases</p>
                    </article>
                    <article className="mini-card">
                      <strong>{approvedUsers.length}</strong>
                      <p>Approved system users</p>
                    </article>
                  </div>
                </section>
              )}

              {currentActivity === 'emergency-queue' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <Siren size={18} />
                    <h4>Emergency queue</h4>
                  </div>

                  <div className="alert-stack">
                    {alerts.map((alert) => (
                      <article key={alert.id} className="alert-row">
                        <div>
                          <strong>
                            Bed {alert.bed}: {alert.patient}
                          </strong>
                          <p>{alert.message}</p>
                        </div>
                        <StatusPill tone="rose">{alert.priority}</StatusPill>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </section>
          )}

          {activeRole === 'nurse' && (
            <section className="role-panel">
              <div className="section-head">
                <div>
                  <p className="eyebrow">Nursing staff workspace</p>
                  <h3>Emergency handoff, bed-based temperature checks, and new admissions</h3>
                </div>
                <StatusPill tone={nurseBedAccess ? 'teal' : 'amber'}>
                  Nurse bed allocation {nurseBedAccess ? 'enabled' : 'disabled'}
                </StatusPill>
              </div>

              {currentActivity === 'temperature' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <Thermometer size={18} />
                    <h4>Temperature check by bed number</h4>
                  </div>

                  <form className="stack-form" onSubmit={handleTemperatureSubmit}>
                    <label>
                      <span>Bed number</span>
                      <select
                        value={temperatureForm.bed}
                        onChange={(event) =>
                          setTemperatureForm((current) => ({
                            ...current,
                            bed: event.target.value,
                          }))
                        }
                      >
                        {activePatients.map((patient) => (
                          <option key={patient.id} value={patient.bed}>
                            Bed {patient.bed} - {patient.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      <span>Latest temperature</span>
                      <input
                        type="number"
                        step="0.1"
                        min="95"
                        max="105"
                        value={temperatureForm.reading}
                        onChange={(event) =>
                          setTemperatureForm((current) => ({
                            ...current,
                            reading: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <button type="submit" className="primary-button">
                      Mark temperature checked
                    </button>
                  </form>
                </section>
              )}

              {currentActivity === 'emergency' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <Siren size={18} />
                    <h4>Notify doctor during emergency</h4>
                  </div>

                  <form className="stack-form" onSubmit={handleEmergencySubmit}>
                    <label>
                      <span>Patient bed</span>
                      <select
                        value={emergencyForm.bed}
                        onChange={(event) =>
                          setEmergencyForm((current) => ({
                            ...current,
                            bed: event.target.value,
                          }))
                        }
                      >
                        {activePatients.map((patient) => (
                          <option key={patient.id} value={patient.bed}>
                            Bed {patient.bed} - {patient.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label>
                      <span>Emergency note</span>
                      <textarea
                        rows="4"
                        value={emergencyForm.message}
                        onChange={(event) =>
                          setEmergencyForm((current) => ({
                            ...current,
                            message: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <button type="submit" className="secondary-button">
                      Send urgent alert
                    </button>
                  </form>
                </section>
              )}

              {currentActivity === 'admission' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <ClipboardPlus size={18} />
                    <h4>Add new patient admission</h4>
                  </div>

                  <form className="stack-form" onSubmit={handleNurseAdmission}>
                    <label>
                      <span>Patient name</span>
                      <input
                        type="text"
                        value={nurseAdmission.name}
                        onChange={(event) =>
                          setNurseAdmission((current) => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label>
                      <span>Age</span>
                      <input
                        type="number"
                        min="1"
                        value={nurseAdmission.age}
                        onChange={(event) =>
                          setNurseAdmission((current) => ({
                            ...current,
                            age: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label>
                      <span>Fever days</span>
                      <input
                        type="number"
                        min="0"
                        value={nurseAdmission.feverDays}
                        onChange={(event) =>
                          setNurseAdmission((current) => ({
                            ...current,
                            feverDays: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label>
                      <span>Symptoms</span>
                      <input
                        type="text"
                        value={nurseAdmission.symptoms}
                        onChange={(event) =>
                          setNurseAdmission((current) => ({
                            ...current,
                            symptoms: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label>
                      <span>Bed number</span>
                      <select
                        value={nurseAdmission.preferredBed}
                        onChange={(event) =>
                          setNurseAdmission((current) => ({
                            ...current,
                            preferredBed: event.target.value,
                          }))
                        }
                        disabled={!nurseBedAccess}
                      >
                        <option value="auto">Auto assign</option>
                        {openBeds.map((bed) => (
                          <option key={bed} value={bed}>
                            Bed {bed}
                          </option>
                        ))}
                      </select>
                    </label>

                    <button
                      type="submit"
                      className="primary-button"
                      disabled={openBeds.length === 0}
                    >
                      Admit patient
                    </button>
                  </form>
                </section>
              )}

              {currentActivity === 'discharge' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <BellRing size={18} />
                    <h4>Doctor discharge instructions</h4>
                  </div>

                  <div className="alert-stack">
                    {decisionLog.map((entry) => (
                      <article key={entry.id} className="alert-row">
                        <div>
                          <strong>
                            Bed {entry.bed}: {entry.patient}
                          </strong>
                          <p>{entry.decision}</p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}

              {currentActivity === 'bed-status' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <CheckCheck size={18} />
                    <h4>Bed status for rounds</h4>
                  </div>

                  <div className="patient-stack">
                    {activePatients.map((patient) => (
                      <article key={patient.id} className="patient-card">
                        <div className="patient-topline">
                          <strong>
                            Bed {patient.bed} - {patient.name}
                          </strong>
                          <StatusPill tone={patient.temperatureChecked ? 'teal' : 'amber'}>
                            {patient.temperatureChecked ? 'Temp checked' : 'Temp pending'}
                          </StatusPill>
                        </div>
                        <p>{patient.symptoms.join(', ')}</p>
                        <div className="patient-meta">
                          <span>
                            Last 3 days:{' '}
                            {patient.feverReadings.map(formatTemperature).join(', ')}
                          </span>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </section>
          )}

          {activeRole === 'doctor' && (
            <section className="role-panel">
              <div className="section-head">
                <div>
                  <p className="eyebrow">Doctor review desk</p>
                  <h3>Patient symptom tracking, checked status, and discharge decisions</h3>
                </div>
                <StatusPill tone="rose">{noFeverNotifications.length} auto notifications</StatusPill>
              </div>

              {currentActivity === 'alerts' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <BellRing size={18} />
                    <h4>Automatic no-fever notifications</h4>
                  </div>

                  <div className="alert-stack">
                    {noFeverNotifications.map((patient) => (
                      <article key={patient.id} className="alert-row">
                        <div>
                          <strong>
                            Bed {patient.bed}: {patient.name}
                          </strong>
                          <p>No fever has been logged for 3 full days by nursing staff.</p>
                        </div>
                        <StatusPill tone="sage">Review discharge</StatusPill>
                      </article>
                    ))}
                    {noFeverNotifications.length === 0 && (
                      <article className="alert-row quiet">
                        <p>No patients have completed 3 fever-free days yet.</p>
                      </article>
                    )}
                  </div>
                </section>
              )}

              {currentActivity === 'review' && (
                <section className="tool-panel">
                  <div className="panel-title">
                    <LayoutDashboard size={18} />
                    <h4>Bed-based patient review</h4>
                  </div>

                  <label className="review-picker">
                    <span>Select bed</span>
                    <select
                      value={doctorReviewBed}
                      onChange={(event) => setDoctorReviewBed(event.target.value)}
                    >
                      {activePatients.map((patient) => (
                        <option key={patient.id} value={patient.bed}>
                          Bed {patient.bed} - {patient.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  {selectedDoctorReview && (
                    <article className="review-card">
                      <div className="patient-topline">
                        <strong>{selectedDoctorReview.name}</strong>
                        <StatusPill tone="teal">Bed {selectedDoctorReview.bed}</StatusPill>
                      </div>
                      <p>{selectedDoctorReview.symptoms.join(', ')}</p>
                      <div className="review-grid">
                        <span>Current status: {selectedDoctorReview.status}</span>
                        <span>Fever days: {selectedDoctorReview.feverDays}</span>
                        <span>
                          Latest temperature:{' '}
                          {formatTemperature(selectedDoctorReview.feverReadings.at(-1))}
                        </span>
                      </div>
                      <div className="action-row">
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => handleDoctorChecked(selectedDoctorReview.id)}
                        >
                          {selectedDoctorReview.doctorChecked ? 'Mark unchecked' : 'Mark checked'}
                        </button>
                        <button
                          type="button"
                          className="primary-button"
                          onClick={() => handleDoctorDecision(selectedDoctorReview.id, true)}
                        >
                          Approve discharge
                        </button>
                        <button
                          type="button"
                          className="ghost-button"
                          onClick={() => handleDoctorDecision(selectedDoctorReview.id, false)}
                        >
                          Continue care
                        </button>
                      </div>
                    </article>
                  )}
                </section>
              )}

              {currentActivity === 'patients' && (
                <section className="tool-panel">
                <div className="panel-title">
                  <ClipboardCheck size={18} />
                  <h4>All admitted patients</h4>
                </div>

                <div className="table-shell">
                  <table>
                    <thead>
                      <tr>
                        <th>Bed</th>
                        <th>Patient</th>
                        <th>Symptoms</th>
                        <th>Last temp</th>
                        <th>Doctor checked</th>
                        <th>Discharge</th>
                      </tr>
                    </thead>
                    <tbody>
                      {activePatients.map((patient) => (
                        <tr key={patient.id}>
                          <td>{patient.bed}</td>
                          <td>{patient.name}</td>
                          <td>{patient.symptoms.join(', ')}</td>
                          <td>{formatTemperature(patient.feverReadings.at(-1))}</td>
                          <td>
                            <StatusPill tone={patient.doctorChecked ? 'teal' : 'amber'}>
                              {patient.doctorChecked ? 'Checked' : 'Pending'}
                            </StatusPill>
                          </td>
                          <td>
                            <StatusPill tone={patient.dischargeRecommended ? 'sage' : 'rose'}>
                              {patient.dischargeRecommended ? 'Ready' : 'Hold'}
                            </StatusPill>
                          </td>
                        </tr>
                    ))}
                  </tbody>
                </table>
              </div>
                </section>
              )}
            </section>
          )}

          {activeRole === 'patient' && (
            <section className="role-panel">
              <div className="section-head">
                <div>
                  <p className="eyebrow">Patient self assessment</p>
                  <h3>Simple symptom guidance with hospitalization only for prolonged fever</h3>
                </div>
                <StatusPill tone="amber">Low priority patient-facing flow</StatusPill>
              </div>

              {currentActivity === 'assessment' && (
                <div className="content-grid two-up">
                  <section className="tool-panel">
                  <div className="panel-title">
                    <HeartPulse size={18} />
                    <h4>Assess symptoms</h4>
                  </div>

                  <form className="stack-form" onSubmit={handleSelfAssessmentSubmit}>
                    <label>
                      <span>Patient name</span>
                      <input
                        type="text"
                        value={selfAssessment.name}
                        onChange={(event) =>
                          setSelfAssessment((current) => ({
                            ...current,
                            name: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label>
                      <span>Fever for how many days?</span>
                      <input
                        type="number"
                        min="0"
                        value={selfAssessment.feverDays}
                        onChange={(event) =>
                          setSelfAssessment((current) => ({
                            ...current,
                            feverDays: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={selfAssessment.cough}
                        onChange={(event) =>
                          setSelfAssessment((current) => ({
                            ...current,
                            cough: event.target.checked,
                          }))
                        }
                      />
                      <span>Cough</span>
                    </label>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={selfAssessment.breathlessness}
                        onChange={(event) =>
                          setSelfAssessment((current) => ({
                            ...current,
                            breathlessness: event.target.checked,
                          }))
                        }
                      />
                      <span>Breathlessness</span>
                    </label>

                    <label className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={selfAssessment.fatigue}
                        onChange={(event) =>
                          setSelfAssessment((current) => ({
                            ...current,
                            fatigue: event.target.checked,
                          }))
                        }
                      />
                      <span>Fatigue</span>
                    </label>

                    <button type="submit" className="primary-button">
                      Check next step
                    </button>
                  </form>
                  </section>

                  <section className="tool-panel">
                  <div className="panel-title">
                    <BedDouble size={18} />
                    <h4>Recommended next action</h4>
                  </div>

                  <div className={`assessment-card ${assessmentResult?.tone || 'neutral'}`}>
                    <strong>{assessmentResult?.title || 'Waiting for assessment'}</strong>
                    <p>
                      {assessmentResult?.detail ||
                        'Patients are hospitalized only when fever is prolonged for 3 or more days.'}
                    </p>
                  </div>

                  <div className="guidance-list">
                    <article className="mini-card">
                      <strong>Hospitalization rule</strong>
                      <p>Bed allocation happens only if prolonged fever is reported.</p>
                    </article>
                    <article className="mini-card">
                      <strong>What patients see</strong>
                      <p>Once admitted, the bed number appears immediately as the next step.</p>
                    </article>
                  </div>
                  </section>
                </div>
              )}
            </section>
          )}
        </main>
      </div>

      <ToastStack toasts={toasts} />
    </>
  )
}

export default App
