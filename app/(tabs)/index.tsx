import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';

import { HelloWave } from '@/components/HelloWave';
import ParallaxScrollView from '@/components/ParallaxScrollView';
import { ThemedText } from '@/components/ThemedText';
import { ThemedView } from '@/components/ThemedView';

export default function HomeScreen() {
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#A1CEDC', dark: '#1D3D47' }}
      headerImage={
        <Image
          source={require('@/assets/images/partial-react-logo.png')}
          style={styles.reactLogo}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Minesweeper Guide</ThemedText>
        <HelloWave />
      </ThemedView>
      
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">How to Play Minesweeper</ThemedText>
        <ThemedText>
          Minesweeper is a classic puzzle game where you need to clear a minefield without detonating any mines.
        </ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Game Objective</ThemedText>
        <ThemedText>
          Reveal all cells that don't contain mines. Flag all cells that contain mines.
        </ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Controls</ThemedText>
        <ThemedText>
          • <ThemedText type="defaultSemiBold">Dig Mode</ThemedText>: Tap a cell to reveal what's underneath.
        </ThemedText>
        <ThemedText>
          • <ThemedText type="defaultSemiBold">Flag Mode</ThemedText>: Toggle flag mode to mark cells you suspect contain mines.
        </ThemedText>
        <ThemedText>
          • <ThemedText type="defaultSemiBold">New Game</ThemedText>: Start a fresh game anytime.
        </ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Understanding Numbers</ThemedText>
        <ThemedText>
          When you reveal a cell, it may show a number. This number indicates how many mines are in the adjacent cells.
        </ThemedText>
        <ThemedText>
          • <ThemedText style={styles.oneCount}>1</ThemedText> - One adjacent mine
        </ThemedText>
        <ThemedText>
          • <ThemedText style={styles.twoCount}>2</ThemedText> - Two adjacent mines
        </ThemedText>
        <ThemedText>
          • <ThemedText style={styles.threeCount}>3</ThemedText> - Three adjacent mines
        </ThemedText>
        <ThemedText>
          • <ThemedText style={styles.fourCount}>4</ThemedText> or more - Four or more adjacent mines
        </ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Difficulty Levels</ThemedText>
        <ThemedText>
          • <ThemedText type="defaultSemiBold">Easy</ThemedText>: 9×9 grid with 10 mines
        </ThemedText>
        <ThemedText>
          • <ThemedText type="defaultSemiBold">Medium</ThemedText>: 12×12 grid with 20 mines
        </ThemedText>
        <ThemedText>
          • <ThemedText type="defaultSemiBold">Hard</ThemedText>: 16×16 grid with 40 mines
        </ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Tips & Strategies</ThemedText>
        <ThemedText>
          • Start by revealing cells in the corners or edges where there are fewer adjacent cells.
        </ThemedText>
        <ThemedText>
          • Use process of elimination to determine where mines are located.
        </ThemedText>
        <ThemedText>
          • When you're certain about a mine's location, flag it to avoid accidentally tapping it later.
        </ThemedText>
        <ThemedText>
          • Keep track of the mine counter to know how many mines are left to find.
        </ThemedText>
      </ThemedView>
      
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Ready to Play?</ThemedText>
        <ThemedText>
          Tap the Minesweeper tab at the bottom of your screen to start playing!
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 16,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
  oneCount: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
  twoCount: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  threeCount: {
    color: '#FF9800',
    fontWeight: 'bold',
  },
  fourCount: {
    color: '#9C27B0',
    fontWeight: 'bold',
  },
});
