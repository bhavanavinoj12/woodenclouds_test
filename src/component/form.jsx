import { useEffect, useState } from "react";
import './form.css'
const Form = () => {
  const [step, setStep] = useState(1);

  const [countries, setCountries] = useState([]);
  const [cities, setCities] = useState([]);

  const [loadingCountries, setLoadingCountries] = useState(false);
  const [loadingCities, setLoadingCities] = useState(false);

  const [apiError, setApiError] = useState("");

  const [formData, setFormData] = useState({ fullName: "", dob: "", email: "", gender: "",
    address1: "", address2: "",country: "",city: "",
  });

  const [errors, setErrors] = useState({});

 
  useEffect(() => {
    setLoadingCountries(true);
    fetch("https://restcountries.com/v3.1/all?fields=name")
      .then(res => {
        if (!res.ok) throw new Error("Failed to fetch countries");
        return res.json();
      })
      .then(data => {
        const countryNames = data
          .map(c => c.name.common)
          .sort();
        setCountries(countryNames);
        setLoadingCountries(false);
      })
      .catch(() => {
        setApiError("Failed to load countries");
        setLoadingCountries(false);
      });
  }, []);


  useEffect(() => {
    if (!formData.country) return;

    setLoadingCities(true);
    setCities([]);

    fetch("https://countriesnow.space/api/v0.1/countries/cities", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ country: formData.country }),
    })
      .then(res => res.json())
      .then(data => {
        setCities(data.data || []);
        setLoadingCities(false);
      })
      .catch(() => {
        setApiError("Failed to load cities");
        setLoadingCities(false);
      });
  }, [formData.country]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "country") {
      setFormData(prev => ({
        ...prev,
        country: value,
        city: "",
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  
  const validateStep1 = () => {
    const err = {};

    if (!formData.fullName) err.fullName = "Full name is required";

    if (!formData.email) err.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      err.email = "Invalid email format";

    if (!formData.dob) err.dob = "Date of birth is required";
    else if (new Date(formData.dob) > new Date())
      err.dob = "DOB cannot be in the future";

    if (!formData.gender) err.gender = "Gender is required";

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const validateStep2 = () => {
    const err = {};

    if (!formData.address1) err.address1 = "Address is required";
    if (!formData.country) err.country = "Country is required";
    if (!formData.city) err.city = "City is required";

    setErrors(err);
    return Object.keys(err).length === 0;
  };


  const handleSubmit = () => {
    console.log("Final Form Data:", formData);
    alert("Form submitted successfully! Check console.");
  };


  return (
    <main>
      <h1>Multi-Step Registration Form</h1>
      <p>Step {step} of 3</p>

      <form>
     
        {step === 1 && (
          <section>
            <h2>Personal Information</h2>

            <label>
              Full Name
              <input
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
              />
              {errors.fullName && <span>{errors.fullName}</span>}
            </label>

            <label>
              Date of Birth
              <input
                type="date"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
              />
              {errors.dob && <span>{errors.dob}</span>}
            </label>

            <label>
              Email
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && <span>{errors.email}</span>}
            </label>

            <fieldset>
              <legend>Gender</legend>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="Male"
                  onChange={handleChange}
                />
                Male
              </label>
              <label>
                <input
                  type="radio"
                  name="gender"
                  value="Female"
                  onChange={handleChange}
                />
                Female
              </label>
              {errors.gender && <span>{errors.gender}</span>}
            </fieldset>

            <button type="button" onClick={() => validateStep1() && setStep(2)}>
              Next
            </button>
          </section>
        )}

   
        {step === 2 && (
          <section>
            <h2>Address Information</h2>

            <label>
              Address Line 1
              <input
                name="address1"
                value={formData.address1}
                onChange={handleChange}
              />
              {errors.address1 && <span>{errors.address1}</span>}
            </label>

            <label>
              Address Line 2
              <input
                name="address2"
                value={formData.address2}
                onChange={handleChange}
              />
            </label>

            <label>
              Country
              {loadingCountries ? (
                <p>Loading countries...</p>
              ) : (
                <select
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                >
                  <option value="">Select country</option>
                  {countries.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              )}
              {errors.country && <span>{errors.country}</span>}
            </label>

            <label>
              City
              {loadingCities ? (
                <p>Loading cities...</p>
              ) : (
                <select
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  disabled={!formData.country}
                >
                  <option value="">Select city</option>
                  {cities.map(city => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              )}
              {errors.city && <span>{errors.city}</span>}
            </label>

            <button type="button" onClick={() => setStep(1)}>Back</button>
            <button type="button" onClick={() => validateStep2() && setStep(3)}>
              Next
            </button>
          </section>
        )}

        
        {step === 3 && (
          <section>
            <h2>Review & Submit</h2>
            <pre>{JSON.stringify(formData, null, 2)}</pre>

            <button type="button" onClick={() => setStep(2)}>Back</button>
            <button type="button" onClick={handleSubmit}>Submit</button>
          </section>
        )}
      </form>
    </main>
  );
};

export default Form;