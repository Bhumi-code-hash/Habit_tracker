import {Account, Client, Databases} from 'react-native-appwrite';

const client = new Client()
.setEndpoint(process.env.EXPO_PUBLIC_APPWRITE_ENDPOINT!)
.setProject(process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!);


export const account = new Account(client);
export const databases = new Databases(client);

const DATABASEID = process.env.EXPO_PUBLIC_DB_ID!;
const HABITSCOLLECTIONID = process.env.EXPO_PUBLIC_HABITS_COLLECTION!;
const COMPLETIONSCOLLECTIONID = process.env.EXPO_PUBLIC_COMPLETIONS_COLLECTION!;

export {DATABASEID, HABITSCOLLECTIONID, COMPLETIONSCOLLECTIONID,client};


export interface RealTimeResponese{
    events: string[];
    payload: any;

}
/*
EXPO_PUBLIC_APPWRITE_PROJECT_ID=68ca55a9001bc405fcd8
EXPO_PUBLIC_APPWRITE_PROJECT_NAME="expo-habit-tracker"
EXPO_PUBLIC_APPWRITE_ENDPOINT=https://fra.cloud.appwrite.io/v1*/