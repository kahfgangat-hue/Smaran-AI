import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { loginUser } from "../../services/authService";
import { getUserProfile } from "../../services/userService";

import "./ElderLogin.css";


function ElderLogin() {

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
        profile.role !== "elder"
      ) {

        setMessage(
          "This account is not registered as an Elder."
        );

        return;
      }


      navigate(
        "/elder/dashboard"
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

    <div className="elder-login-page">

      <div className="elder-login-card">


        {/* BRAND */}

        <div className="elder-login-brand">

          <h1>
            Smaran AI
          </h1>

          <p>
            A friendly place for your
            daily activities
          </p>

        </div>


        {/* TITLE */}

        <div className="elder-login-title">

          <h2>
            Welcome Back
          </h2>

          <p>
            Please sign in to continue.
          </p>

        </div>


        {/* FORM */}

        <form
          className="elder-login-form"
          onSubmit={handleLogin}
        >


          {/* EMAIL */}

          <div className="elder-login-group">

            <label htmlFor="elder-email">
              Email Address
            </label>

            <input
              id="elder-email"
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

          <div className="elder-login-group">

            <label htmlFor="elder-password">
              Password
            </label>

            <input
              id="elder-password"
              name="password"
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


          {/* ERROR */}

          {message && (

            <div
              className="elder-login-message"
              role="alert"
            >
              {message}
            </div>

          )}


          {/* LOGIN BUTTON */}

          <button
            type="submit"
            className="elder-login-button"
          >
            Login
          </button>


        </form>


        {/* REGISTER */}

        <div className="elder-login-register">

          <p>
            Don't have an account?
          </p>

          <Link
            to="/elder/register"
            className="elder-create-link"
          >
            Create Elder Account
          </Link>

        </div>


      </div>

    </div>
  );
}


export default ElderLogin;