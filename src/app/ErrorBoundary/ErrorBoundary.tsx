import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Text, View } from 'react-native';
import Button from '@components/Button';
import Icon from '@components/Icon';
import { reportError } from '@utils/errors';
import colors from '@utils/colors';
import styles from './ErrorBoundary.style';

type ErrorBoundaryProps = { children: ReactNode };
type ErrorBoundaryState = { hasError: boolean };

/** Ağaçta yakalanmamış bir render hatası olursa beyaz ekran yerine kurtarma ekranı gösterir. */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    reportError(error, 'ErrorBoundary', { componentStack: info.componentStack });
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <Icon name="alert-circle-outline" size={44} color={colors.primary} />
        </View>
        <Text style={styles.title}>Bir şeyler ters gitti</Text>
        <Text style={styles.message}>
          Beklenmedik bir hata oluştu. Lütfen tekrar deneyin.
        </Text>
        <Button label="Tekrar Dene" shape="pill" onPress={this.reset} />
      </View>
    );
  }
}

export default ErrorBoundary;
