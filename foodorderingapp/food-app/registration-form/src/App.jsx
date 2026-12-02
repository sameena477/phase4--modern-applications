import { useState } from 'react';

const emptyErrors = {
  firstName: '',
  email: '',
  phone: '',
};

function App() {
  const [values, setValues] = useState({
    firstName: '',
    email: '',
    phone: '',
  });
  const [errors, setErrors] = useState(emptyErrors);
  const [isSubmitted, setIsSubmitted] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;

    setValues((currentValues) => ({
      ...currentValues,
      [name]: value,
    }));
    setIsSubmitted(false);
  }

  function validateForm() {
    const nextErrors = { ...emptyErrors };
    const firstNamePattern = /^[A-Za-z]{3,20}$/;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phonePattern = /^[0-9]{10}$/;

    if (!values.firstName) {
      nextErrors.firstName = 'First name is required.';
    } else if (!firstNamePattern.test(values.firstName)) {
      nextErrors.firstName = 'Use 3 to 20 letters only, with no spaces.';
    }

    if (!values.email) {
      nextErrors.email = 'Email ID is required.';
    } else if (!emailPattern.test(values.email)) {
      nextErrors.email = 'Enter a valid email address with @ and a dot after it.';
    }

    if (!values.phone) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!phonePattern.test(values.phone)) {
      nextErrors.phone = 'Enter exactly 10 digits (0-9).';
    }

    return nextErrors;
  }

  function handleSubmit(event) {
    event.preventDefault();

    const nextErrors = validateForm();
    setErrors(nextErrors);

    const hasErrors = Object.values(nextErrors).some((error) => error !== '');
    setIsSubmitted(!hasErrors);
  }

  return (
    <main className="page-shell">
      <section className="form-panel" aria-labelledby="form-title">
        <p className="eyebrow">GET STARTED</p>
        <h1 id="form-title">Create your account</h1>
        <p className="intro">Enter your details to complete registration.</p>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label htmlFor="firstName">First Name</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              placeholder="e.g. Alex"
              autoComplete="given-name"
              value={values.firstName}
              onChange={handleChange}
              aria-invalid={Boolean(errors.firstName)}
              aria-describedby={errors.firstName ? 'firstName-error' : undefined}
            />
            {errors.firstName && (
              <p className="error-message" id="firstName-error" role="alert">
                {errors.firstName}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="email">Email ID</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="alex@example.com"
              autoComplete="email"
              value={values.email}
              onChange={handleChange}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-error' : undefined}
            />
            {errors.email && (
              <p className="error-message" id="email-error" role="alert">
                {errors.email}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="phone">Phone Number</label>
            <input
              id="phone"
              name="phone"
              type="tel"
              placeholder="10-digit phone number"
              autoComplete="tel"
              inputMode="numeric"
              value={values.phone}
              onChange={handleChange}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
            />
            {errors.phone && (
              <p className="error-message" id="phone-error" role="alert">
                {errors.phone}
              </p>
            )}
          </div>

          <button type="submit">Submit registration</button>

          {isSubmitted && (
            <p className="success-message" role="status">
              Registration completed successfully.
            </p>
          )}
        </form>
      </section>
    </main>
  );
}

export default App;