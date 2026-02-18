import React, { useState, useRef, useEffect } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform,
  ActivityIndicator
} from "react-native";
import { Ionicons } from '@expo/vector-icons'; // Iconos
import { sendMessageToRasa } from "../services/rasa";

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot'; // Añadimos esto para diferenciar colores
};

export default function ChatAssistant() {
  const [isOpen, setIsOpen] = useState(false); // Para abrir/cerrar el chat
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  
  const flatListRef = useRef<FlatList>(null);

  // Auto-scroll al final cuando llega un mensaje
  useEffect(() => {
    if (isOpen && messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages, isOpen]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userText = input.trim();
    setInput(""); // Limpiar input rápido

    // 1. Añadir mensaje usuario
    const userMessage: Message = { 
        id: Date.now().toString(), 
        text: userText, 
        sender: 'user' 
    };
    setMessages((prev) => [...prev, userMessage]);

    setLoading(true);

    try {
      // 2. Llamar a Rasa
      const botTexts = await sendMessageToRasa(userText);

      // 3. Añadir respuestas del bot
      const botMessages: Message[] = botTexts.map((text, index) => ({
        id: `${Date.now()}-${index}`, // ID único combinado
        text,
        sender: 'bot'
      }));

      setMessages((prev) => [...prev, ...botMessages]);
    } catch (error) {
      // Mensaje de error si falla
      setMessages((prev) => [...prev, {
          id: Date.now().toString(),
          text: "Lo siento, tengo problemas de conexión ahora mismo.",
          sender: 'bot'
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Renderizado de cada burbuja
  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === 'user';
    return (
      <View style={[
        styles.bubble, 
        isUser ? styles.userBubble : styles.botBubble
      ]}>
        <Text style={isUser ? styles.userText : styles.botText}>
            {item.text}
        </Text>
      </View>
    );
  };

  if (!isOpen) {
    return (
      <TouchableOpacity style={styles.floatingButton} onPress={() => setIsOpen(true)}>
        <Ionicons name="chatbubble-ellipses" size={30} color="white" />
      </TouchableOpacity>
    );
  }

  return (
    <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.chatContainer}
    >
      {/* Cabecera del Chat */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Asistente IA</Text>
        <TouchableOpacity onPress={() => setIsOpen(false)}>
            <Ionicons name="close" size={24} color="#333" />
        </TouchableOpacity>
      </View>

      {/* Lista de Mensajes */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        contentContainerStyle={{ padding: 10 }}
      />

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Pregunta algo..."
          style={styles.input}
          onSubmitEditing={sendMessage}
        />
        <TouchableOpacity 
            onPress={sendMessage} 
            disabled={loading}
            style={styles.sendButton}
        >
            {loading ? (
                <ActivityIndicator size="small" color="white" />
            ) : (
                <Ionicons name="send" size={20} color="white" />
            )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // Botón flotante (cerrado)
  floatingButton: {
    position: 'absolute',
    bottom: 90,
    right: 22,
    width: 57,
    height: 57,
    borderRadius: 30,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5, // Sombra Android
    shadowColor: '#000', // Sombra iOS
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    zIndex: 1000,
  },
  // Contenedor principal (abierto)
  chatContainer: {
    position: 'absolute',
    bottom: 30, // Un poco elevado del borde
    right: 20,
    width: 350, // O un ancho fijo como 350
    maxWidth: 400,
    height: 500, // Altura del chat
    maxHeight:500,
    backgroundColor: 'white',
    borderRadius: 20,
    elevation: 10,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    zIndex: 1000,
    overflow: 'hidden',
    borderColor: '#ddd',
    borderWidth: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontWeight: 'bold',
    fontSize: 16,
  },
  // Burbujas
  bubble: {
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
    maxWidth: '80%',
  },
  userBubble: {
    alignSelf: 'flex-end',
    backgroundColor: '#007AFF',
    borderBottomRightRadius: 2,
  },
  botBubble: {
    alignSelf: 'flex-start',
    backgroundColor: '#E5E5EA',
    borderBottomLeftRadius: 2,
  },
  userText: { color: 'white' },
  botText: { color: 'black' },
  // Input
  inputContainer: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginRight: 10,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  }
});