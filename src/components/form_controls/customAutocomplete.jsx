import React, { useState, useEffect } from "react";
import Autocomplete from "@mui/material/Autocomplete";
import { styled, useTheme } from "@mui/material";
import PropTypes from "prop-types";

const Input = styled("input")(({ theme, hasError, type }) => ({
//   border:
//     type === "checkbox" || type === "file"
//       ? "none"
//       : `1px solid ${hasError ? theme.palette.error.main : theme.palette.grey[400]}`,
  padding: type === "checkbox" || type === "file" ? 0 : theme.spacing(0.5, 1),
  fontWeight: theme.typography.fontWeightRegular,
  fontSize: "13px",
  width: type === "checkbox" ? "auto" : "100%",
  textTransform: type !== "file" ? "uppercase" : "none", // No uppercase for file inputs
  ":focus": {
    outline: "none",
    borderColor: "1px solid grey"
  },
  ...(type === "checkbox" && {
    accentColor: theme.palette.primary.main // Set checkbox accent color to match primary theme color
  })
}));

/**
 * CustomAutoComplete component
 *
 * @param {object} props - The props for the component
 * @param {array} props.list - The list of options for the autocomplete, each option is an object with `value` and `label` properties
 * @param {string} props.value - The currently selected value
 * @param {function} props.onChange - The function to call when the selected value changes
 * @param {string} [props.placeholder] - The placeholder text for the input field
 * @param {boolean} [props.hasError] - The placeholder text for the input field
 * @param {object} [props.style]
 * @param {boolean} [props.disabled]
 * @returns {JSX.Element}
 */

const CustomAutoComplete = (props) => {
  const { list = [], disabled = false, hasError = false } = props;
  const theme = useTheme();
  const [suggestions, setSuggestions] = useState(list);
  const [selectedValue, setSelectedValue] = useState(null);

  useEffect(() => {
    setSuggestions([...list]);
  }, [list, props.value]);

  useEffect(() => {
    if (suggestions.length <= 0) return;
    const val = suggestions.filter((ob) => ob.value === props.value);
    if (val.length > 0) {
      setSelectedValue(val[0]);
    } else {
      setSelectedValue(null);
    }
  }, [props.list, props.value, suggestions]);

  return (
    <Autocomplete
      options={suggestions}
      disabled={disabled}
      getOptionLabel={(option) => option?.label}
      isOptionEqualToValue={(option, value) => option.value === props.value}
      renderInput={(params) => (
        <div ref={params.InputProps.ref}>
          <Input
            {...params.inputProps}
            style={{
              ...props.style,
              border: `1px solid ${hasError ? theme.palette.error.main : theme.palette.grey[600]}`
            }} // Conditionally change border color based on error
            placeholder={props.placeholder}
            hasError={hasError}
          />
        </div>
      )}
      onChange={(e, v) => {
        if (v) {
          props.onChange(v.value);
          setSelectedValue(v);
        } else {
          props.onChange(null);
          setSelectedValue(null);
        }
      }}
      value={selectedValue}
    />
  );
};

CustomAutoComplete.propTypes = {
  id: PropTypes.string,
  name: PropTypes.string,
  value: PropTypes.string,
  onChange: PropTypes.func.isRequired,
  placeholder: PropTypes.string,
  style: PropTypes.object,
  list: PropTypes.arrayOf(
    PropTypes.shape({
      value: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired
    })
  ).isRequired
};

export default CustomAutoComplete;
