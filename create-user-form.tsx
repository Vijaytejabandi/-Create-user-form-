import { useState, FormEvent } from "react";

// TODO: Replace with your personal token from the
// /challenge-details/<token> page you were given.
const AUTH_TOKEN = "PASTE_YOUR_TOKEN_HERE";

const API_BASE_URL =
  "https://api.challenge.hennge.com/password-validation-challenge-api/001";

type PasswordCheck = {
  id: string;
  message: string;
  test: (password: string) => boolean;
};

// Order doesn't matter per the requirements, but keeping it stable
// makes the UI predictable as the user types.
const PASSWORD_CHECKS: PasswordCheck[] = [
  {
    id: "length-min",
    message: "Password must be at least 10 characters long",
    test: (password) => password.length >= 10,
  },
  {
    id: "length-max",
    message: "Password must be at most 24 characters long",
    test: (password) => password.length <= 24,
  },
  {
    id: "no-spaces",
    message: "Password cannot contain spaces",
    test: (password) => !/\s/.test(password),
  },
  {
    id: "has-number",
    message: "Password must contain at least one number",
    test: (password) => /[0-9]/.test(password),
  },
  {
    id: "has-uppercase",
    message: "Password must contain at least one uppercase letter",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "has-lowercase",
    message: "Password must contain at least one lowercase letter",
    test: (password) => /[a-z]/.test(password),
  },
];

type CreateUserFormProps = {
  onUserCreated?: () => void;
};

export const CreateUserForm = ({ onUserCreated }: CreateUserFormProps) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiErrorMessage, setApiErrorMessage] = useState<string | null>(null);

  // Only show validation messages for criteria the current password FAILS.
  const failedChecks = PASSWORD_CHECKS.filter((check) => !check.test(password));
  const isPasswordValid = failedChecks.length === 0;
  const isUsernameValid = username.trim().length > 0;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Reset previous API error on every new submission attempt.
    setApiErrorMessage(null);

    if (!isUsernameValid || !isPasswordValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/challenge-signup`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${AUTH_TOKEN}`,
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        onUserCreated?.();
        return;
      }

      if (response.status === 401 || response.status === 403) {
        setApiErrorMessage("Not authenticated to access this resource.");
        return;
      }

      if (response.status === 400) {
        // Specific case: password rejected for being too common/guessable.
        setApiErrorMessage(
          "Sorry, the entered password is not allowed, please try a different one."
        );
        return;
      }

      // Generic 500 (or anything else unexpected).
      setApiErrorMessage("Something went wrong, please try again.");
    } catch {
      setApiErrorMessage("Something went wrong, please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="create-user-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="username">Username</label>
      <input
        id="username"
        name="username"
        type="text"
        value={username}
        onChange={(event) => setUsername(event.target.value)}
        aria-invalid={!isUsernameValid}
      />

      <label htmlFor="password">Password</label>
      <input
        id="password"
        name="password"
        type="password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
        aria-invalid={!isPasswordValid}
        aria-describedby="password-requirements"
      />

      {failedChecks.length > 0 && (
        <ul id="password-requirements" className="password-requirements">
          {failedChecks.map((check) => (
            <li key={check.id}>{check.message}</li>
          ))}
        </ul>
      )}

      {apiErrorMessage && (
        <ul className="api-error" role="alert">
          <li>{apiErrorMessage}</li>
        </ul>
      )}

      <button type="submit" disabled={isSubmitting}>
        Submit
      </button>
    </form>
  );
};

export default CreateUserForm;
