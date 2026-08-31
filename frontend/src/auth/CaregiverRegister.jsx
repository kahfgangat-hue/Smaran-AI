import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { registerUser } from "../../services/authService";
import { createUserProfile } from "../../services/userService";

import "./CaregiverRegister.css";


function CaregiverRegister() {

  const navigate = useNavigate();

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [message, setMessage] =
    useState("");


  const handleRegister = async (event) => {

    event.preventDefault();

    setMessage("");


    try {

      const user =
        await registerUser(
          email,
          password
        );


      await createUserProfile(
        user.uid,
        {
          name: name,
          email: email,
          role: "caregiver",
        }
      );


      navigate(
        "/caregiver/dashboard"
      );


    } catch (error) {

      console.error(
        "Registration error:",
        error
      );

      setMessage(
        error?.message ||
        "Registration failed. Please check your details."
      );
    }
  };


  return (

    <div className="caregiver-register-page">

      <div className="caregiver-register-card">


        {/* BRAND */}

        <div className="caregiver-register-brand">

          <h1>
            Smaran AI
          </h1>

          <p>
            Supporting better care, together
          </p>

        </div>


        {/* TITLE */}

        <div className="caregiver-register-title">

          <h2>
            Create Caregiver Account
          </h2>

          <p>
            Create an account to manage
            and support your elders.
          </p>

        </div>


        {/* FORM */}

        <form
          className="caregiver-register-form"
          onSubmit={handleRegister}
        >


          {/* NAME */}

          <div className="caregiver-register-group">

            <label htmlFor="caregiver-name">
              Your Name
            </label>

            <input
              id="caregiver-name"
              name="name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(event) =>
                setName(
                  event.target.value
                )
              }
              autoComplete="name"
              required
            />

          </div>


          {/* EMAIL */}

          <div className="caregiver-register-group">

            <label htmlFor="caregiver-register-email">
              Email Address
            </label>

            <input
              id="caregiver-register-email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) =>
                setEmail(
                  event.target.value
                )
              }
              autoComplete="email"
              required
            />

          </div>


          {/* PASSWORD */}

          <div className="caregiver-register-group">

            <label htmlFor="caregiver-register-password">
              Password
            </label>

            <p className="caregiver-password-help">
              Your password must contain at least
              6 characters.
            </p>

            <input
              id="caregiver-register-password"
              name="password"
              type="password"
              placeholder="Create a password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value
                )
              }
              autoComplete="new-password"
              minLength={6}
              required
            />

          </div>


          {/* ERROR */}

          {message && (

            <div
              className="caregiver-register-message"
              role="alert"
            >
              {message}
            </div>

          )}


          {/* CREATE ACCOUNT */}

          <button
            type="submit"
            className="caregiver-register-button"
          >
            Create Caregiver Account
          </button>


        </form>


        {/* LOGIN LINK */}

        <div className="caregiver-register-login">

          <p>
            Already have an account?
          </p>

          <Link
            to="/caregiver/login"
            className="caregiver-login-link"
          >
            Caregiver Login
          </Link>

        </div>


      </div>

    </div>
  );
}


export default CaregiverRegister;