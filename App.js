import React, { useEffect, useState } from "react";
import {
  ActivityIndicator, Alert, FlatList, KeyboardAvoidingView, Platform,
  SafeAreaView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query, serverTimestamp, updateDoc
} from "firebase/firestore";
import { db, isConfigured } from "./firebase";

const LOCAL_KEY = "@todoapp_items";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState("");
  const [editing, setEditing] = useState(null);
  const [editText, setEditText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isConfigured && db) {
      const q = query(collection(db, "todos"), orderBy("createdAt", "desc"));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        setTodos(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
        setLoading(false);
      }, (error) => {
        Alert.alert("Firebase error", error.message);
        setLoading(false);
      });
      return unsubscribe;
    }

    let active = true;
    AsyncStorage.getItem(LOCAL_KEY).then((value) => {
      if (active) setTodos(value ? JSON.parse(value) : []);
      setLoading(false);
    }).catch(() => setLoading(false));
    return () => { active = false; };
  }, []);

  const saveLocal = async (items) => {
    setTodos(items);
    await AsyncStorage.setItem(LOCAL_KEY, JSON.stringify(items));
  };

  const addTodo = async () => {
    const heading = newTodo.trim();
    if (!heading) {
      Alert.alert("Belum ada tugas", "Tulis kegiatan yang ingin ditambahkan.");
      return;
    }
    try {
      if (isConfigured && db) {
        await addDoc(collection(db, "todos"), { heading, createdAt: serverTimestamp() });
      } else {
        await saveLocal([{ id: String(Date.now()), heading, createdAt: Date.now() }, ...todos]);
      }
      setNewTodo("");
    } catch (error) {
      Alert.alert("Gagal menambahkan", error.message);
    }
  };

  const deleteTodo = (item) => {
    Alert.alert("Hapus tugas?", `Tugas "${item.heading}" akan dihapus.`, [
      { text: "Batal", style: "cancel" },
      { text: "Hapus", style: "destructive", onPress: async () => {
        try {
          if (isConfigured && db) await deleteDoc(doc(db, "todos", item.id));
          else await saveLocal(todos.filter((todo) => todo.id !== item.id));
        } catch (error) { Alert.alert("Gagal menghapus", error.message); }
      }}
    ]);
  };

  const openDetail = (item) => {
    setEditing(item);
    setEditText(item.heading);
  };

  const updateTodo = async () => {
    const heading = editText.trim();
    if (!heading) {
      Alert.alert("Tugas kosong", "Nama tugas tidak boleh kosong.");
      return;
    }
    try {
      if (isConfigured && db) {
        await updateDoc(doc(db, "todos", editing.id), { heading });
      } else {
        await saveLocal(todos.map((todo) => todo.id === editing.id ? { ...todo, heading } : todo));
      }
      setEditing(null);
    } catch (error) {
      Alert.alert("Gagal mengubah", error.message);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F7FC" />
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {editing ? (
          <View style={styles.detail}>
            <TouchableOpacity onPress={() => setEditing(null)} style={styles.back}>
              <Text style={styles.backText}>‹  Kembali</Text>
            </TouchableOpacity>
            <Text style={styles.eyebrow}>DETAIL KEGIATAN</Text>
            <Text style={styles.title}>Edit tugas</Text>
            <TextInput
              value={editText}
              onChangeText={setEditText}
              placeholder="Ubah nama kegiatan"
              placeholderTextColor="#98A2B3"
              style={styles.editInput}
              autoFocus
              multiline
            />
            <TouchableOpacity style={styles.primaryButton} onPress={updateTodo}>
              <Text style={styles.primaryText}>SIMPAN PERUBAHAN</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            <View style={styles.header}>
              <Text style={styles.eyebrow}>CATAT DAN ATUR KEGIATAN</Text>
              <Text style={styles.title}>Todos App</Text>
              <Text style={styles.subtitle}>Satu langkah kecil, satu tugas selesai.</Text>
            </View>

            <View style={styles.form}>
              <TextInput
                value={newTodo}
                onChangeText={setNewTodo}
                placeholder="Contoh: Kerjakan tugas kuliah"
                placeholderTextColor="#98A2B3"
                style={styles.input}
                returnKeyType="done"
                onSubmitEditing={addTodo}
              />
              <TouchableOpacity style={styles.addButton} onPress={addTodo}>
                <Text style={styles.addText}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.listHeader}>
              <Text style={styles.sectionTitle}>Daftar tugas</Text>
              <View style={styles.count}><Text style={styles.countText}>{todos.length}</Text></View>
            </View>

            {loading ? <ActivityIndicator size="large" color="#4169E1" style={{ marginTop: 35 }} /> : (
              <FlatList
                data={todos}
                keyExtractor={(item) => item.id}
                contentContainerStyle={todos.length ? styles.list : styles.emptyWrap}
                ListEmptyComponent={
                  <View style={styles.empty}>
                    <Text style={styles.emptyIcon}>☑</Text>
                    <Text style={styles.emptyTitle}>Belum ada tugas</Text>
                    <Text style={styles.emptyText}>Tambahkan kegiatan pertama lu di kolom atas.</Text>
                  </View>
                }
                renderItem={({ item, index }) => (
                  <View style={styles.todoCard}>
                    <View style={styles.number}><Text style={styles.numberText}>{String(index + 1).padStart(2, "0")}</Text></View>
                    <TouchableOpacity style={styles.todoMain} onPress={() => openDetail(item)}>
                      <Text style={styles.todoText}>{item.heading}</Text>
                      <Text style={styles.tapHint}>Ketuk untuk mengedit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.deleteButton} onPress={() => deleteTodo(item)}>
                      <Text style={styles.deleteText}>Hapus</Text>
                    </TouchableOpacity>
                  </View>
                )}
              />
            )}

            <Text style={styles.footer}>
              {isConfigured ? "Terhubung ke Firebase Firestore" : "Mode lokal • Hubungkan Firebase untuk menyimpan data online"}
            </Text>
          </>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F4F7FC" },
  container: { flex: 1, paddingHorizontal: 22 },
  header: { paddingTop: 34, paddingBottom: 25 },
  eyebrow: { color: "#4169E1", fontSize: 11, fontWeight: "800", letterSpacing: 1.6, marginBottom: 9 },
  title: { color: "#17233C", fontSize: 34, fontWeight: "800", letterSpacing: -1 },
  subtitle: { color: "#77839A", fontSize: 14, marginTop: 7 },
  form: { flexDirection: "row", gap: 10, marginBottom: 28 },
  input: { flex: 1, height: 54, borderRadius: 15, backgroundColor: "#FFFFFF", paddingHorizontal: 16, color: "#17233C", fontSize: 14, borderWidth: 1, borderColor: "#E6EBF3" },
  addButton: { width: 54, height: 54, borderRadius: 15, backgroundColor: "#4169E1", alignItems: "center", justifyContent: "center" },
  addText: { color: "#FFFFFF", fontSize: 29, fontWeight: "400", marginTop: -3 },
  listHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 13 },
  sectionTitle: { color: "#17233C", fontSize: 18, fontWeight: "800" },
  count: { backgroundColor: "#E5ECFF", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  countText: { color: "#4169E1", fontWeight: "800", fontSize: 12 },
  list: { paddingBottom: 18, gap: 10 },
  todoCard: { backgroundColor: "#FFFFFF", borderRadius: 16, padding: 13, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: "#E9EEF6" },
  number: { width: 38, height: 38, borderRadius: 12, backgroundColor: "#EEF2FF", alignItems: "center", justifyContent: "center" },
  numberText: { color: "#4169E1", fontSize: 12, fontWeight: "800" },
  todoMain: { flex: 1, paddingHorizontal: 12, paddingVertical: 3 },
  todoText: { color: "#25324A", fontSize: 15, fontWeight: "700" },
  tapHint: { color: "#98A2B3", fontSize: 11, marginTop: 4 },
  deleteButton: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 9, backgroundColor: "#FFF0F0" },
  deleteText: { color: "#D94848", fontSize: 11, fontWeight: "700" },
  emptyWrap: { flexGrow: 1, justifyContent: "center" },
  empty: { alignItems: "center", paddingHorizontal: 25, paddingBottom: 80 },
  emptyIcon: { fontSize: 42, color: "#9AADEB", marginBottom: 12 },
  emptyTitle: { color: "#25324A", fontSize: 17, fontWeight: "800" },
  emptyText: { color: "#8994A8", fontSize: 13, textAlign: "center", marginTop: 6, lineHeight: 20 },
  footer: { color: "#98A2B3", textAlign: "center", fontSize: 10, paddingVertical: 12 },
  detail: { flex: 1, paddingTop: 22 },
  back: { marginBottom: 42 },
  backText: { color: "#4169E1", fontSize: 15, fontWeight: "700" },
  editInput: { minHeight: 120, backgroundColor: "#FFFFFF", borderRadius: 16, borderWidth: 1, borderColor: "#E6EBF3", padding: 17, fontSize: 16, color: "#17233C", textAlignVertical: "top", marginTop: 24 },
  primaryButton: { backgroundColor: "#4169E1", padding: 17, borderRadius: 14, alignItems: "center", marginTop: 18 },
  primaryText: { color: "#FFFFFF", fontWeight: "800", letterSpacing: 0.5 }
});
