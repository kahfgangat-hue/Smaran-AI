import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "../../services/authService";
import { getUserProfile } from "../../services/userService";

import "./CaregiverLogin.css";


function CaregiverLogin() {

  const navigate = useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [message, setMessage] =
    useState("");


  const handleLogin = async (event) => {

    event.preventDefault();

    setMessage("");


    try {

      const user =
        await loginUser(
          email,
          password
        );


      const profile =
        await getUserProfile(
          user.uid
        );


      if (
        !profile ||
        profile.role !== "caregiver"
      ) {

        setMessage(
          "This account is not registered as a Caregiver."
        );

        return;
      }


      navigate(
        "/caregiver/dashboard"
      );


    } catch (error) {

      console.error(
        "Login error:",
        error
      );

      setMessage(
        error.message
      );
    }
  };


  return (

    <div className="caregiver-login-page">

      <div className="caregiver-login-card">


        {/* BRAND */}

        <div className="caregiver-login-brand">

          <h1>
            Smaran AI
          </h1>

          <p>
            Supporting better care, together
          </p>

        </div>


        {/* TITLE */}

        <div className="caregiver-login-title">

          <h2>
            Caregiver Login
          </h2>

          <p>
            Sign in to manage and support
            your elders.
          </p>

        </div>


        {/* LOGIN FORM */}

        <form
          className="caregiver-login-form"
          onSubmit={handleLogin}
        >


          {/* EMAIL */}

          <div className="caregiver-form-group">

            <label htmlFor="caregiver-email">
              Email Address
            </label>

            <input
              id="caregiver-email"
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

          <div className="caregiver-form-group">

            <label htmlFor="caregiver-password">
              Password
            </label>

            <input
              id="caregiver-password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(event) =>
                setPassword(
                  event.target.value
                )
              }
              autoComplete="current-password"
              required
            />

          </div>


          {/* LOGIN BUTTON */}

          <button
            type="submit"
            className="caregiver-login-button"
          >
            Login
          </button>

        </form>


        {/* ERROR MESSAGE */}

        {message && (

          <p
            className="caregiver-login-message"
            role="alert"
          >
            {message}
          </p>

        )}


        {/* REGISTER */}

        <div className="caregiver-login-register">

          <p>

            Don't have an account?{" "}

            <Link
              to="/caregiver/register"
            >
              Create Caregiver Account
            </Link>

          </p>

        </div>


      </div>

    </div>
  );
}


export default CaregiverLogin;