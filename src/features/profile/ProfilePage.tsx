import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageContainer }  from '@/components/layout/PageContainer';
import { FormField }      from '@/components/forms/FormField';
import { AlertBanner }    from '@/components/common/AlertBanner';
import { useAuth }        from '@/context/AuthContext';
import { useProfile }     from '@/hooks/useProfile';
import { validators }     from '@/utils/validators';
import { ROUTES }         from '@/router/routes';

export default function ProfilePage() {
  const { user } = useAuth();
  const profile  = useProfile();

  const [fullName,      setFullName]      = useState(user?.fullName ?? '');
  const [phone,         setPhone]         = useState(user?.phone    ?? '');
  const [nameTouched,   setNameTouched]   = useState(false);
  const [phoneTouched,  setPhoneTouched]  = useState(false);

  const nameError  = validators.required(fullName);
  const phoneError = validators.phone(phone);
  const showNameError  = nameTouched  && nameError  !== true ? String(nameError)  : '';
  const showPhoneError = phoneTouched && phoneError !== true ? String(phoneError) : '';

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setNameTouched(true);
    setPhoneTouched(true);
    if (nameError !== true || phoneError !== true) return;
    try {
      await profile.update({ fullName: fullName.trim(), phone: phone.trim() });
    } catch { /* error state lives in useProfile */ }
  }

  return (
    <PageContainer title="My Profile" subtitle="Manage your personal information.">
      <div className="row g-4">

        {/* Left: avatar + account info */}
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm p-4 text-center">
            <div
              className="avatar-lg rounded-circle bg-primary d-flex align-items-center justify-content-center mx-auto mb-3"
              aria-hidden="true"
            >
              <i className="bi bi-person-fill fs-2 text-white" />
            </div>
            <h5 className="fw-bold mb-1">{user?.fullName}</h5>
            <p className="text-muted small mb-2">{user?.email}</p>
            {user?.isVerified ? (
              <span className="badge bg-success-subtle text-success border border-success-subtle">
                <i className="bi bi-patch-check-fill me-1" />Email Verified
              </span>
            ) : (
              <span className="badge bg-warning-subtle text-warning border border-warning-subtle">
                <i className="bi bi-exclamation-circle me-1" />Email Unverified
              </span>
            )}

            <hr className="my-3" />

            {/* KYC status shortcut */}
            <Link to={ROUTES.KYC} className="btn btn-outline-primary btn-sm w-100">
              <i className="bi bi-file-earmark-check me-2" aria-hidden="true" />
              Manage KYC
            </Link>
          </div>
        </div>

        {/* Right: edit form */}
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm p-4">
            <h6 className="fw-bold mb-4">Edit Details</h6>

            {profile.isSuccess && (
              <AlertBanner
                variant="success"
                message="Profile updated successfully."
                onDismiss={profile.reset}
              />
            )}
            {profile.isError && (
              <AlertBanner
                message={profile.errorMessage}
                onDismiss={profile.reset}
              />
            )}

            <form onSubmit={handleSubmit} noValidate>
              <FormField
                label="Full Name"
                id="profile-name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                touched={nameTouched}
                error={showNameError}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => setNameTouched(true)}
                disabled={profile.isLoading}
              />

              <FormField
                label="Mobile Number"
                id="profile-phone"
                type="tel"
                required
                autoComplete="tel"
                value={phone}
                touched={phoneTouched}
                error={showPhoneError}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => setPhoneTouched(true)}
                disabled={profile.isLoading}
              />

              {/* Email is read-only — changing email would require re-verification */}
              <div className="mb-3">
                <label className="form-label fw-semibold mb-1 small text-muted">
                  Email Address
                  <span className="ms-2 badge bg-light text-muted border small">read-only</span>
                </label>
                <input
                  type="email"
                  className="form-control bg-light"
                  value={user?.email ?? ''}
                  readOnly
                  tabIndex={-1}
                  aria-label="Email address (read-only)"
                />
                <div className="form-text">Contact support to change your email address.</div>
              </div>

              <button
                type="submit"
                className="btn btn-primary fw-semibold px-4"
                disabled={profile.isLoading}
                aria-busy={profile.isLoading}
              >
                {profile.isLoading ? (
                  <><span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />Saving…</>
                ) : (
                  'Save Changes'
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </PageContainer>
  );
}
