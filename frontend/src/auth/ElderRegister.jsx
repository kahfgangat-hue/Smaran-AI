import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { registerUser } from "../../services/authService";
import { createUserProfile } from "../../services/userService";

import "./ElderRegister.css";


function ElderRegister() {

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
          role: "elder",
        }
      );


      navigate(
        "/elder/dashboard"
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

    <div className="elder-register-page">

      <div className="elder-register-card">


        {/* BRAND */}

        <div className="elder-register-brand">

          <h1>
            Smaran AI
          </h1>

          <p>
            A friendly place for your
            daily activities
          </p>

        </div>


        {/* TITLE */}

        <div className="elder-register-title">

          <h2>
            Create Your Account
          </h2>

          <p>
            Enter your details to get started.
          </p>

        </div>


        {/* FORM */}

        <form
          className="elder-register-form"
          onSubmit={handleRegister}
        >


          {/* NAME */}

          <div className="elder-register-group">

            <label htmlFor="elder-register-name">
              Your Name
            </label>

            <input
              id="elder-register-name"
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

          <div className="elder-register-group">

            <label htmlFor="elder-register-email">
              Email Address
            </label>

            <input
              id="elder-register-email"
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

          <div className="elder-register-group">

            <label htmlFor="elder-register-password">
              Password
            </label>

            <p className="elder-password-help">
              Your password must contain at least
              6 characters.
            </p>

            <input
              id="elder-register-password"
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
              className="elder-register-message"
              role="alert"
            >
              {message}
            </div>

          )}


          {/* CREATE ACCOUNT */}

          <button
            type="submit"
            className="elder-register-button"
          >
            Create Elder Account
          </button>


        </form>


        {/* LOGIN */}

        <div className="elder-register-login">

          <p>
            Already have an account?
          </p>

          <Link
            to="/elder/login"
            className="elder-login-link"
          >
            Elder Login
          </Link>

        </div>


      </div>

    </div>
  );
}


export default ElderRegister;