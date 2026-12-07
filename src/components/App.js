
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import {
  setProfile,
  addEducation,
  updateEducation,
  deleteEducation,
  addSkill,
  deleteSkill,
  addProject,
  updateProject,
  deleteProject,
  addSocial,
  deleteSocial,
  loadResume
} from "./store";

function App() {
  const dispatch = useDispatch();
  const resume = useSelector(state => state.resume);

  const [step, setStep] = useState(0);

  // Load saved resume
  useEffect(() => {
    async function fetchResume() {
      try {
        const response = await fetch("/api/resume");

        if (response.ok) {
          const data = await response.json();
          dispatch(loadResume(data));
          return;
        }
      } catch (error) {
        console.log("Using local storage");
      }

      const saved = localStorage.getItem("resume");

      if (saved) {
        dispatch(loadResume(JSON.parse(saved)));
      }
    }

    fetchResume();
  }, [dispatch]);

  // Save resume
  const saveResume = async () => {
    const data = JSON.stringify(resume);

    localStorage.setItem("resume", data);

    try {
      const response = await fetch("/api/resume", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json"
        },
        body: data
      });

      if (response.ok) {
        alert("Resume saved to database!");
      } else {
        alert("Resume saved locally. Database API unavailable.");
      }
    } catch (error) {
      alert("Resume saved locally. Connect a backend to save to database.");
    }
  };

  const next = () => {
    setStep(prev => Math.min(prev + 1, 5));
  };

  const back = () => {
    setStep(prev => Math.max(prev - 1, 0));
  };

  return (
    <div className="App">
      <h1>Resume Builder</h1>

      <div className="steps">
        {["Profile", "Education", "Skills", "Projects", "Social Media", "Resume"].map(
          (item, index) => (
            <button
              key={item}
              className={step === index ? "active" : ""}
              onClick={() => setStep(index)}
            >
              {item}
            </button>
          )
        )}
      </div>

      <div className="form-container">

        {/* PAGE 1: PROFILE */}
        {step === 0 && (
          <Profile
            profile={resume.profile}
            dispatch={dispatch}
          />
        )}

        {/* PAGE 2: EDUCATION */}
        {step === 1 && (
          <Education
            education={resume.education}
            dispatch={dispatch}
          />
        )}

        {/* PAGE 3: SKILLS */}
        {step === 2 && (
          <Skills
            skills={resume.skills}
            dispatch={dispatch}
          />
        )}

        {/* PAGE 4: PROJECTS */}
        {step === 3 && (
          <Projects
            projects={resume.projects}
            dispatch={dispatch}
          />
        )}

        {/* PAGE 5: SOCIAL MEDIA */}
        {step === 4 && (
          <Social
            social={resume.social}
            dispatch={dispatch}
          />
        )}

        {/* FINAL RESUME */}
        {step === 5 && (
          <ResumePreview resume={resume} />
        )}

        {/* NAVIGATION */}
        <div className="navigation">
          {step > 0 && (
            <button id="back" onClick={back}>
              Back
            </button>
          )}

          <button onClick={saveResume}>
            Save
          </button>

          {step < 4 && (
            <button id="next" onClick={next}>
              Next
            </button>
          )}

          {step === 4 && (
            <button id="save_continue" onClick={next}>
              Save & Continue
            </button>
          )}

          {step === 5 && (
            <button onClick={saveResume}>
              Save Resume
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// PROFILE COMPONENT
function Profile({ profile, dispatch }) {
  const handleChange = (e) => {
    dispatch(
      setProfile({
        [e.target.name]: e.target.value
      })
    );
  };

  return (
    <div>
      <h2>Profile Information</h2>

      <input
        name="fname"
        placeholder="First Name"
        value={profile.fname}
        onChange={handleChange}
      />

      <input
        name="lname"
        placeholder="Last Name"
        value={profile.lname}
        onChange={handleChange}
      />

      <input
        name="phone"
        placeholder="Phone Number"
        value={profile.phone}
        onChange={handleChange}
      />

      <input
        name="address"
        placeholder="Address"
        value={profile.address}
        onChange={handleChange}
      />

      <input
        name="url"
        placeholder="Profile Image URL"
        value={profile.url}
        onChange={handleChange}
      />
    </div>
  );
}

// EDUCATION COMPONENT
function Education({ education, dispatch }) {
  const handleAdd = () => {
    dispatch(
      addEducation({
        courseName: "",
        completionYear: "",
        college: "",
        percentage: ""
      })
    );
  };

  const handleChange = (index, e) => {
    dispatch(
      updateEducation({
        index,
        data: {
          ...education[index],
          [e.target.name]: e.target.value
        }
      })
    );
  };

  return (
    <div>
      <h2>Education Details</h2>

      {education.map((item, index) => (
        <div className="entry" key={index}>
          <input
            name="courseName"
            placeholder="Course Name"
            value={item.courseName}
            onChange={e => handleChange(index, e)}
          />

          <input
            name="completionYear"
            placeholder="Completion Year"
            value={item.completionYear}
            onChange={e => handleChange(index, e)}
          />

          <input
            name="college"
            placeholder="College Name"
            value={item.college}
            onChange={e => handleChange(index, e)}
          />

          <input
            name="percentage"
            placeholder="Percentage / CGPA"
            value={item.percentage}
            onChange={e => handleChange(index, e)}
          />

          <button
            id="delete"
            onClick={() => dispatch(deleteEducation(index))}
          >
            Delete
          </button>
        </div>
      ))}

      <button id="add_education" onClick={handleAdd}>
        Add Education
      </button>
    </div>
  );
}

// SKILLS COMPONENT
function Skills({ skills, dispatch }) {
  const [skill, setSkill] = useState("");

  const handleAdd = () => {
    if (!skill.trim()) return;

    dispatch(addSkill(skill.trim()));
    setSkill("");
  };

  return (
    <div>
      <h2>Skills</h2>

      <input
        name="skill"
        placeholder="Enter a skill"
        value={skill}
        onChange={e => setSkill(e.target.value)}
      />

      <button id="add_skill" onClick={handleAdd}>
        Add Skill
      </button>

      {skills.map((item, index) => (
        <div className="entry" key={index}>
          <span>{item}</span>

          <button
            id="delete_skill"
            onClick={() => dispatch(deleteSkill(index))}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

// PROJECTS COMPONENT
function Projects({ projects, dispatch }) {
  const handleAdd = () => {
    dispatch(
      addProject({
        projectName: "",
        techStack: "",
        description: ""
      })
    );
  };

  const handleChange = (index, e) => {
    dispatch(
      updateProject({
        index,
        data: {
          ...projects[index],
          [e.target.name]: e.target.value
        }
      })
    );
  };

  return (
    <div>
      <h2>Projects</h2>

      {projects.map((project, index) => (
        <div className="entry" key={index}>
          <input
            name="projectName"
            placeholder="Project Name"
            value={project.projectName}
            onChange={e => handleChange(index, e)}
          />

          <input
            name="techStack"
            placeholder="Technologies Used"
            value={project.techStack}
            onChange={e => handleChange(index, e)}
          />

          <textarea
            name="description"
            placeholder="Project Description"
            value={project.description}
            onChange={e => handleChange(index, e)}
          />

          <button
            id="delete"
            onClick={() => dispatch(deleteProject(index))}
          >
            Delete
          </button>
        </div>
      ))}

      <button id="add_project" onClick={handleAdd}>
        Add Project
      </button>
    </div>
  );
}

// SOCIAL MEDIA COMPONENT
function Social({ social, dispatch }) {
  const [link, setLink] = useState("");

  const handleAdd = () => {
    if (!link.trim()) return;

    dispatch(addSocial(link.trim()));
    setLink("");
  };

  return (
    <div>
      <h2>Social Media Links</h2>

      <input
        name="Social"
        placeholder="Enter LinkedIn / GitHub URL"
        value={link}
        onChange={e => setLink(e.target.value)}
      />

      <button id="add_social" onClick={handleAdd}>
        Add Social Link
      </button>

      {social.map((item, index) => (
        <div className="entry" key={index}>
          <a href={item} target="_blank" rel="noreferrer">
            {item}
          </a>

          <button
            id="delete_social"
            onClick={() => dispatch(deleteSocial(index))}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

// FINAL RESUME PREVIEW
function ResumePreview({ resume }) {
  const { profile, education, skills, projects, social } = resume;

  return (
    <div className="resume">
      <h2>My Resume</h2>

      {profile.url && (
        <img
          src={profile.url}
          alt="Profile"
          className="profile-image"
        />
      )}

      <h1>{profile.fname} {profile.lname}</h1>

      <p>{profile.phone}</p>
      <p>{profile.address}</p>

      <hr />

      <h3>Education</h3>
      {education.map((item, index) => (
        <div key={index}>
          <h4>{item.courseName}</h4>
          <p>{item.college}</p>
          <p>{item.completionYear} | {item.percentage}</p>
        </div>
      ))}

      <hr />

      <h3>Skills</h3>
      <ul>
        {skills.map((skill, index) => (
          <li key={index}>{skill}</li>
        ))}
      </ul>

      <hr />

      <h3>Projects</h3>
      {projects.map((project, index) => (
        <div key={index}>
          <h4>{project.projectName}</h4>
          <p><b>Tech Stack:</b> {project.techStack}</p>
          <p>{project.description}</p>
        </div>
      ))}

      <hr />

      <h3>Social Media</h3>
      {social.map((item, index) => (
        <p key={index}>
          <a href={item} target="_blank" rel="noreferrer">
            {item}
          </a>
        </p>
      ))}
    </div>
  );
}

export default App;
