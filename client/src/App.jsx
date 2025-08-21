import './App.css';
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import '@fontsource/roboto/800.css';
import '@fontsource/roboto/900.css';
import * as React from 'react';
import {Stack, Typography} from "@mui/material";
import LoginDialog from "./loginDialog.jsx"
import RegisterDialog from "./registerDialog.jsx";

export default function App() {
  return (
  <Stack spacing={2} className="center">
    <Typography variant={"h4"} component={"h4"}>Welcome to OpenPass!</Typography>
    <Stack direction="row" spacing={2}>
      <LoginDialog />
      <RegisterDialog />
    </Stack>
  </Stack>
  )
}