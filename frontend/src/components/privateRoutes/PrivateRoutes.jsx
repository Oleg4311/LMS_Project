import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate } from "react-router-dom";
import { setUsernameAC } from '../../store/profile/actionsCreators';

function PrivateRoutes(props) {

    const dispatch = useDispatch();
    const isLoggedIn = useSelector((store) => Boolean(store.profile?.userName));
    const [checked, setChecked] = useState(false);

    // localStorage может пережить серверную сессию, поэтому проверяем её до показа страниц
    useEffect(() => {
        if (!isLoggedIn) return;
        fetch('/userinfo').then((res) => {
            if (res.status === 401) {
                ['userName', 'userId', 'userRole'].forEach((key) => localStorage.removeItem(key));
                dispatch(setUsernameAC({}));
            } else {
                setChecked(true);
            }
        }).catch(() => setChecked(true));
    }, [isLoggedIn, dispatch]);

    if (!isLoggedIn) {
        return <Navigate to="/login" />;
    }

    return checked ? <>{props.children}</> : null;
}

export default PrivateRoutes;
