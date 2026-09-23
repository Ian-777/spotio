import {
    useContext,
} from "react";

import {
    View,
    StyleSheet,
} from "react-native";

import {
    useNavigation,
} from "@react-navigation/native";

import {
    AuthContext,
} from "../context/AuthContext";

import EventForm from "../components/events/EventForm";

export default function CreateEventScreen() {

    const { userToken } = useContext(AuthContext);

    const navigation = useNavigation();

    function handleSuccess() {
        navigation.goBack();
    }

    return (

        <View style={styles.container}>

            <EventForm
                userToken={userToken}
                onSuccess={handleSuccess}
            />

        </View>

    );

}

const styles = StyleSheet.create({

    container: {
        flex: 1,
        backgroundColor: "#0D0D0D",
        padding: 20,
    },

});