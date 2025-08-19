import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Alert, Text } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { ThemedView } from '@/components/ThemedView';
import { ThemedText } from '@/components/ThemedText';
import { useColorScheme } from '@/hooks/useColorScheme';
import * as Haptics from 'expo-haptics';

// Define cell types
type CellState = {
  revealed: boolean;
  flagged: boolean;
  hasMine: boolean;
  adjacentMines: number;
};

// Game difficulty settings
const DIFFICULTY = {
  EASY: { rows: 9, cols: 9, mines: 10 },
  MEDIUM: { rows: 12, cols: 12, mines: 20 },
  HARD: { rows: 16, cols: 16, mines: 40 },
};

export default function MinesweeperScreen() {
  const colorScheme = useColorScheme();
  const [difficulty, setDifficulty] = useState('EASY');
  const [board, setBoard] = useState<CellState[][]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [flagMode, setFlagMode] = useState(false);
  const [minesLeft, setMinesLeft] = useState(DIFFICULTY.EASY.mines);
  const [timer, setTimer] = useState(0);
  const [timerInterval, setTimerInterval] = useState<NodeJS.Timeout | null>(null);

  // Initialize the game board
  const initializeBoard = () => {
    const { rows, cols, mines } = DIFFICULTY[difficulty as keyof typeof DIFFICULTY];
    setMinesLeft(mines);
    setTimer(0);
    
    // Create empty board
    const newBoard: CellState[][] = Array(rows).fill(null).map(() =>
      Array(cols).fill(null).map(() => ({
        revealed: false,
        flagged: false,
        hasMine: false,
        adjacentMines: 0,
      }))
    );

    // Place mines randomly
    let minesPlaced = 0;
    while (minesPlaced < mines) {
      const row = Math.floor(Math.random() * rows);
      const col = Math.floor(Math.random() * cols);
      
      if (!newBoard[row][col].hasMine) {
        newBoard[row][col].hasMine = true;
        minesPlaced++;
      }
    }

    // Calculate adjacent mines
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (!newBoard[row][col].hasMine) {
          let count = 0;
          // Check all 8 surrounding cells
          for (let r = Math.max(0, row - 1); r <= Math.min(rows - 1, row + 1); r++) {
            for (let c = Math.max(0, col - 1); c <= Math.min(cols - 1, col + 1); c++) {
              if (newBoard[r][c].hasMine) count++;
            }
          }
          newBoard[row][col].adjacentMines = count;
        }
      }
    }

    setBoard(newBoard);
    setGameOver(false);
    setGameWon(false);
  };

  // Start the game timer
  const startTimer = () => {
    if (timerInterval) clearInterval(timerInterval);
    
    const interval = setInterval(() => {
      setTimer(prevTimer => prevTimer + 1);
    }, 1000);
    
    setTimerInterval(interval);
  };

  // Stop the game timer
  const stopTimer = () => {
    if (timerInterval) {
      clearInterval(timerInterval);
      setTimerInterval(null);
    }
  };

  // Initialize game on component mount and difficulty change
  useEffect(() => {
    initializeBoard();
    return () => stopTimer();
  }, [difficulty]);

  // Check if the game is won
  const checkWinCondition = (currentBoard: CellState[][]) => {
    const { rows, cols, mines } = DIFFICULTY[difficulty as keyof typeof DIFFICULTY];
    let revealedCount = 0;
    
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (currentBoard[row][col].revealed) revealedCount++;
      }
    }
    
    // Game is won if all non-mine cells are revealed
    if (revealedCount === rows * cols - mines) {
      setGameWon(true);
      stopTimer();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Congratulations!', `You won in ${timer} seconds!`, [
        { text: 'New Game', onPress: initializeBoard },
      ]);
    }
  };

  // Reveal a cell
  const revealCell = (row: number, col: number) => {
    if (gameOver || gameWon || board[row][col].revealed || board[row][col].flagged) return;
    
    // Start timer on first cell reveal
    if (!timerInterval) startTimer();
    
    const newBoard = [...board];
    newBoard[row][col].revealed = true;
    
    // If mine is revealed, game over
    if (newBoard[row][col].hasMine) {
      setGameOver(true);
      stopTimer();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      
      // Reveal all mines
      for (let r = 0; r < newBoard.length; r++) {
        for (let c = 0; c < newBoard[0].length; c++) {
          if (newBoard[r][c].hasMine) newBoard[r][c].revealed = true;
        }
      }
      
      Alert.alert('Game Over', 'You hit a mine!', [
        { text: 'New Game', onPress: initializeBoard },
      ]);
    } 
    // If empty cell (no adjacent mines), reveal surrounding cells
    else if (newBoard[row][col].adjacentMines === 0) {
      revealEmptyCells(newBoard, row, col);
    }
    
    setBoard(newBoard);
    checkWinCondition(newBoard);
  };

  // Recursively reveal empty cells
  const revealEmptyCells = (currentBoard: CellState[][], row: number, col: number) => {
    const { rows, cols } = DIFFICULTY[difficulty as keyof typeof DIFFICULTY];
    
    // Check all 8 surrounding cells
    for (let r = Math.max(0, row - 1); r <= Math.min(rows - 1, row + 1); r++) {
      for (let c = Math.max(0, col - 1); c <= Math.min(cols - 1, col + 1); c++) {
        // Skip the current cell and already revealed cells
        if ((r === row && c === col) || currentBoard[r][c].revealed || currentBoard[r][c].flagged) continue;
        
        currentBoard[r][c].revealed = true;
        
        // If this is also an empty cell, recursively reveal its neighbors
        if (currentBoard[r][c].adjacentMines === 0) {
          revealEmptyCells(currentBoard, r, c);
        }
      }
    }
  };

  // Toggle flag on a cell
  const toggleFlag = (row: number, col: number) => {
    if (gameOver || gameWon || board[row][col].revealed) return;
    
    const newBoard = [...board];
    newBoard[row][col].flagged = !newBoard[row][col].flagged;
    
    // Update mines left count
    setMinesLeft(prevMinesLeft => 
      newBoard[row][col].flagged ? prevMinesLeft - 1 : prevMinesLeft + 1
    );
    
    setBoard(newBoard);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  // Handle cell press
  const handleCellPress = (row: number, col: number) => {
    if (flagMode) {
      toggleFlag(row, col);
    } else {
      revealCell(row, col);
    }
  };

  // Render a single cell
  const renderCell = (cell: CellState, row: number, col: number) => {
    let content = null;
    let cellStyle = [styles.cell];
    
    if (cell.revealed) {
      cellStyle.push(styles.revealedCell);
      
      if (cell.hasMine) {
        content = '💣';
        cellStyle.push(styles.mineCell);
      } else if (cell.adjacentMines > 0) {
        content = cell.adjacentMines.toString();
        cellStyle.push(getMineCountColor(cell.adjacentMines));
      }
    } else if (cell.flagged) {
      content = '🚩';
    }
    
    return (
      <TouchableOpacity 
        key={`${row}-${col}`}
        style={cellStyle} 
        onPress={() => handleCellPress(row, col)}
        activeOpacity={0.7}
      >
        {content && <Text style={styles.cellText}>{content}</Text>}
      </TouchableOpacity>
    );
  };

  // Get color for mine count
  const getMineCountColor = (count: number) => {
    switch (count) {
      case 1: return styles.oneCount;
      case 2: return styles.twoCount;
      case 3: return styles.threeCount;
      case 4: return styles.fourCount;
      default: return styles.fiveOrMoreCount;
    }
  };

  // Change difficulty
  const changeDifficulty = (newDifficulty: string) => {
    setDifficulty(newDifficulty);
    stopTimer();
  };

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <ThemedView style={styles.container}>
      <StatusBar style="auto" />
      
      <ThemedView style={styles.header}>
        <ThemedText type="title">Minesweeper</ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.gameInfo}>
        <ThemedView style={styles.infoBox}>
          <ThemedText>Mines: {minesLeft}</ThemedText>
        </ThemedView>
        
        <ThemedView style={styles.infoBox}>
          <ThemedText>Time: {formatTime(timer)}</ThemedText>
        </ThemedView>
      </ThemedView>
      
      <ThemedView style={styles.difficultyContainer}>
        <TouchableOpacity 
          style={[styles.difficultyButton, difficulty === 'EASY' && styles.selectedDifficulty]} 
          onPress={() => changeDifficulty('EASY')}
        >
          <ThemedText>Easy</ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.difficultyButton, difficulty === 'MEDIUM' && styles.selectedDifficulty]} 
          onPress={() => changeDifficulty('MEDIUM')}
        >
          <ThemedText>Medium</ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.difficultyButton, difficulty === 'HARD' && styles.selectedDifficulty]} 
          onPress={() => changeDifficulty('HARD')}
        >
          <ThemedText>Hard</ThemedText>
        </TouchableOpacity>
      </ThemedView>
      
      <ThemedView style={styles.boardContainer}>
        {board.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.row}>
            {row.map((cell, colIndex) => renderCell(cell, rowIndex, colIndex))}
          </View>
        ))}
      </ThemedView>
      
      <ThemedView style={styles.controls}>
        <TouchableOpacity 
          style={[styles.controlButton, flagMode && styles.activeControl]} 
          onPress={() => setFlagMode(!flagMode)}
        >
          <ThemedText>{flagMode ? '🚩 Flag Mode' : '👆 Dig Mode'}</ThemedText>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.controlButton} 
          onPress={initializeBoard}
        >
          <ThemedText>New Game</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 20,
  },
  gameInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  infoBox: {
    padding: 8,
    borderRadius: 8,
    minWidth: 100,
    alignItems: 'center',
  },
  difficultyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  difficultyButton: {
    padding: 8,
    borderRadius: 8,
    minWidth: 80,
    alignItems: 'center',
  },
  selectedDifficulty: {
    backgroundColor: '#4CAF50',
  },
  boardContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  revealedCell: {
    backgroundColor: '#f5f5f5',
  },
  mineCell: {
    backgroundColor: '#ff8a80',
  },
  cellText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  oneCount: {
    color: '#2196F3',
  },
  twoCount: {
    color: '#4CAF50',
  },
  threeCount: {
    color: '#FF9800',
  },
  fourCount: {
    color: '#9C27B0',
  },
  fiveOrMoreCount: {
    color: '#F44336',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },
  controlButton: {
    padding: 12,
    borderRadius: 8,
    minWidth: 120,
    alignItems: 'center',
    backgroundColor: '#e0e0e0',
  },
  activeControl: {
    backgroundColor: '#4CAF50',
  },
});