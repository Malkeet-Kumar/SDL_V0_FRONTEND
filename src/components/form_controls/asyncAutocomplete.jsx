// import { styled, useTheme } from '@mui/material';
// import Autocomplete from '@mui/material/Autocomplete';
// import CircularProgress from '@mui/material/CircularProgress';
// import PropTypes from 'prop-types';
// import React, { useCallback, useEffect, useState } from 'react';

// const Input = styled('input')(({ theme, hasError, type }) => ({
//   padding: type === 'checkbox' || type === 'file' ? 0 : theme.spacing(0.5, 1),
//   fontWeight: theme.typography.fontWeightRegular,
//   fontSize: '13px',
//   width: type === 'checkbox' ? 'auto' : '100%',
//   textTransform: type !== 'file' ? 'uppercase' : 'none', // No uppercase for file inputs
//   ':focus': {
//     outline: 'none',
//     borderColor: '1px solid grey',
//   },
//   ...(type === 'checkbox' && {
//     accentColor: theme.palette.primary.main, // Set checkbox accent color to match primary theme color
//   }),
// }));

// /**
//  * AsyncAutoComplete component for fetching options asynchronously.
//  *
//  * @param {object} props - The props for the component
//  * @param {string} props.value - The currently selected value
//  * @param {function} props.onChange - The function to call when the selected value changes
//  * @param {string} [props.placeholder] - The placeholder text for the input field
//  * @param {boolean} [props.hasError] - Whether the input has an error
//  * @param {object} [props.style] - Additional custom styling for the input
//  * @param {boolean} [props.disabled] - Disable the input
//  * @param {function} props.fetchOptions - The function that fetches the list of options from the server
//  * @returns {JSX.Element}
//  */

// const AsyncAutoComplete = (props) => {
//   const {
//     fetchOptions = (text) => {},
//     disabled = false,
//     hasError = false,
//     style = {},
//     placeholder = '',
//     searchText = null,
//   } = props;

//   useEffect(() => {
//     console.log(searchText, props.value);
//   }, [searchText, props.value]);
//   const theme = useTheme();
//   const [suggestions, setSuggestions] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [selectedValue, setSelectedValue] = useState(null);
//   const [inputValue, setInputValue] = useState('');

//   // Debounce function to delay fetching suggestions
//   const debounce = (func, delay) => {
//     let timer;
//     return (...args) => {
//       clearTimeout(timer);
//       timer = setTimeout(() => func(...args), delay);
//     };
//   };

//   // Fetch suggestions when the user types in the input
//   const fetchSuggestions = async (query) => {
//     if (!query) {
//       setSuggestions([]); // Clear suggestions if the query is empty
//       return;
//     }
//     setLoading(true);
//     try {
//       const data = await fetchOptions(query); // Call the provided fetchOptions function
//       setSuggestions(data ?? []); // Set the fetched suggestions
//     } catch (error) {
//       console.error('Error fetching suggestions:', error);
//     } finally {
//       setLoading(false);
//     }
//   };

//   // Debounced version of fetchSuggestions
//   const debouncedFetchSuggestions = useCallback(
//     debounce(fetchSuggestions, 500),
//     [],
//   );

//   useEffect(() => {
//     if (searchText || props.value) {
//       debouncedFetchSuggestions(searchText || props.value); // Fetch options based on the initial value
//     }
//   }, [props.value, searchText]);

//   useEffect(() => {
//     if (!props.value && selectedValue === null) {
//       setSuggestions([]);
//       setInputValue('');
//     }
//   }, [props.value, selectedValue]);

//   // Handle blur event to sync inputValue with selectedValue
//   const handleBlur = () => {
//     if (selectedValue) {
//       setInputValue(selectedValue.label || selectedValue.value); // Sync inputValue with selectedValue
//     }
//   };

//   useEffect(() => {
//     if (suggestions.length <= 0) return;
//     const val = suggestions.filter((ob) => ob.value === props.value);
//     if (val.length > 0) {
//       setSelectedValue(val[0]);
//     } else {
//       setSelectedValue(null);
//     }
//   }, [props.value, suggestions]);

//   return (
//     <Autocomplete
//       options={suggestions}
//       disabled={disabled}
//       getOptionLabel={(option) => option.label || ''}
//       isOptionEqualToValue={(option, value) => option.value === value}
//       renderInput={(params) => (
//         <div
//           ref={params.InputProps.ref}
//           style={{
//             display: 'flex',
//             alignItems: 'center',
//             width: '100%',
//             position: 'relative',
//           }}
//         >
//           <Input
//             {...params.inputProps}
//             style={{
//               ...style,
//               border: `1px solid ${
//                 hasError ? theme.palette.error.main : theme.palette.grey[600]
//               }`,
//               flex: 1, // Allow input to take up remaining space
//             }} // Conditionally change border color based on error
//             placeholder={placeholder}
//             hasError={hasError}
//             onBlur={handleBlur} // Handle blur event
//           />
//           {loading && (
//             <CircularProgress
//               size={20}
//               style={{ bottom: 4, right: 4, position: 'absolute' }}
//             />
//           )}
//         </div>
//       )}
//       onInputChange={(e, value) => {
//         setInputValue(value); // Update inputValue in real-time
//         debouncedFetchSuggestions(value); // Fetch new suggestions with debounce
//       }}
//       onChange={(e, v) => {
//         if (v) {
//           props.onChange(v.value); // Pass the selected value back to parent
//           setSelectedValue(v);
//         } else {
//           props.onChange(null);
//           setSelectedValue(null);
//         }
//       }}
//       value={selectedValue}
//       inputValue={inputValue} // Controlled input value
//       loading={loading}
//     />
//   );
// };

// AsyncAutoComplete.propTypes = {
//   value: PropTypes.string,
//   onChange: PropTypes.func.isRequired,
//   placeholder: PropTypes.string,
//   style: PropTypes.object,
//   disabled: PropTypes.bool,
//   hasError: PropTypes.bool,
//   fetchOptions: PropTypes.func.isRequired, // The function to fetch options asynchronously
// };

// export default AsyncAutoComplete;



import { styled, useTheme } from "@mui/material";
import Autocomplete from "@mui/material/Autocomplete";
import CircularProgress from "@mui/material/CircularProgress";
import PropTypes from "prop-types";
import React, { useCallback, useEffect, useState } from "react";

/**
 * Styled input field.
 */
const Input = styled("input")(({ theme, hasError, type }) => ({
  padding: type === "checkbox" || type === "file" ? 0 : theme.spacing(0.5, 1),
  fontWeight: theme.typography.fontWeightRegular,
  fontSize: "13px",
  width: type === "checkbox" ? "auto" : "100%",
  textTransform: type !== "file" ? "uppercase" : "none",
  ":focus": {
    outline: "none",
    borderColor: "1px solid grey",
  },
  ...(type === "checkbox" && {
    accentColor: theme.palette.primary.main,
  }),
}));

/**
 * AsyncAutoComplete component for fetching options asynchronously.
 *
 * @param {object} props - Component props
 * @param {string} props.value - Currently selected value
 * @param {function} props.onChange - Callback when the selected value changes
 * @param {string} [props.placeholder] - Placeholder text
 * @param {boolean} [props.hasError] - Whether the input has an error
 * @param {object} [props.style] - Custom styling for the input
 * @param {boolean} [props.disabled] - Whether the input is disabled
 * @param {function} props.fetchOptions - Function to fetch the options list
 * @param {string} [props.searchText] - External search text
 * @returns {JSX.Element}
 */
const AsyncAutoComplete = (props) => {
  const {
    fetchOptions,
    disabled = false,
    hasError = false,
    style = {},
    placeholder = "",
    searchText = null,
  } = props;

  const theme = useTheme();
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedValue, setSelectedValue] = useState(null);
  const [inputValue, setInputValue] = useState("");

  /**
   * Debounce function to delay fetching suggestions.
   */
  const debounce = (func, delay) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => func(...args), delay);
    };
  };

  /**
   * Fetch suggestions when the user types.
   */
  const fetchSuggestions = async (query) => {
    setLoading(true);
    try {
      const data = await fetchOptions(query);
      setSuggestions(data ?? []);

      // Auto-select first suggestion when searchText is initially set
      if (data?.length > 0 && searchText) {
        setSelectedValue(data[0]);
        setInputValue(data[0].label);
        props.onChange(data[0].value);
      }
    } catch (error) {
      console.error("Error fetching suggestions:", error);
    } finally {
      setLoading(false);
    }
  };

  const debouncedFetchSuggestions = useCallback(debounce(fetchSuggestions, 500), []);

  /**
   * Run when `searchText` changes: Fetch suggestions and auto-select first.
   */
  useEffect(() => {
    if (searchText) {
      debouncedFetchSuggestions(searchText);
    }
  }, [searchText]);

  /**
   * Sync selected value with props when `value` or `suggestions` update.
   */
  useEffect(() => {
    if (suggestions.length > 0) {
      const matchedValue = suggestions.find((item) => item.value === props.value);
      if (matchedValue) {
        setSelectedValue(matchedValue);
        setInputValue(matchedValue.label);
      }
    }
  }, [props.value, suggestions]);


  useEffect(()=>{
    if(!props.value){
      setSelectedValue(null)
      setInputValue("")
    }
  },[props.value])

  return (
    <Autocomplete
      options={suggestions}
      disabled={disabled}
      getOptionLabel={(option) => option.label || ""}
      isOptionEqualToValue={(option, value) => option.value === value?.value}
      value={selectedValue}
      inputValue={inputValue} // Controlled input
      loading={loading}
      onInputChange={(e, newInputValue) => {
        // Prevent clearing input while typing
        if (!loading) {
          setInputValue(newInputValue);
          debouncedFetchSuggestions(newInputValue);
        }
      }}
      onChange={(e, newValue) => {
        if (newValue) {
          props.onChange(newValue.value);
          setSelectedValue(newValue);
          setInputValue(newValue.label);
        } else {
          props.onChange(null);
          setSelectedValue(null);
          setInputValue("");
        }
      }}
      renderInput={(params) => (
        <div ref={params.InputProps.ref} style={{ position: "relative", display: "flex", alignItems: "center" }}>
          <Input
            {...params.inputProps}
            style={{
              ...style,
              border: `1px solid ${hasError ? theme.palette.error.main : theme.palette.grey[600]}`,
              flex: 1,
            }}
            placeholder={placeholder}
          />
          {loading && (
            <CircularProgress size={20} style={{ position: "absolute", right: 4, bottom: 4 }} />
          )}
        </div>
      )}
    />
  );
};

AsyncAutoComplete.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  style: PropTypes.object,
  disabled: PropTypes.bool,
  hasError: PropTypes.bool,
  fetchOptions: PropTypes.func.isRequired,
  searchText: PropTypes.string,
};

export default AsyncAutoComplete;
