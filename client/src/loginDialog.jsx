import * as React from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';

export default function LoginDialog() {
    const [inputValue, setInputValue] = React.useState('');
    const [hasError, setHasError] = React.useState(false);
    const [errorMessage, setErrorMessage] = React.useState('');
    const [open, setOpen] = React.useState(false);

    const handleClickOpen = () => {
        setOpen(true);
    };

    const handleClose = () => {
        setOpen(false);
    };

    const handleChange = (event) => {
        setInputValue(event.target.value);
        if (hasError) {
            setHasError(false);
            setErrorMessage('');
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const formJson = Object.fromEntries(formData.entries());
        const username = formJson.username;
        const password = formJson.password;
        fetch('http://localhost/auth/login', {
            headers: {"Content-Type": "application/json"},
            method: 'POST',
            body: JSON.stringify({
                Username: username,
                Password: password
            }),
        }).then(response => {
            return response.json();
        }).then(json => {
            if (json.error) {
                setHasError(true);
                setErrorMessage(json.error);
            } else {
                handleClose()
            }
        })
    };

    return (
        <React.Fragment>
            <Button variant="contained" onClick={handleClickOpen}>
                Login
            </Button>
            <Dialog open={open} onClose={handleClose}>
                <DialogTitle>Login</DialogTitle>
                <DialogContent>
                    <form onSubmit={handleSubmit} id="login-form" onChange={handleChange}>
                        <TextField
                            error={hasError}
                            autoFocus
                            required
                            margin="dense"
                            id="username"
                            name="username"
                            label="Username"
                            type="text"
                            fullWidth
                            variant="outlined"
                        />
                        <TextField
                            error={hasError}
                            autoFocus
                            required
                            margin="dense"
                            id="password"
                            name="password"
                            label="Password"
                            type="password"
                            fullWidth
                            variant="outlined"
                            helperText={errorMessage}
                        />
                    </form>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button type="submit" form="login-form">
                        Login
                    </Button>
                </DialogActions>
            </Dialog>
        </React.Fragment>
    );
}

