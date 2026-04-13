import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Text,
  Section,
  Hr,
} from 'https://esm.sh/@react-email/components@0.0.22'
import * as React from 'https://esm.sh/react@18.3.1'

interface TermsPrivacyUpdateProps {
  recipientName: string
  updateType: 'terms' | 'privacy' | 'both'
  effectiveDate: string
  summaryChanges: string[]
}

export const TermsPrivacyUpdate = ({
  recipientName,
  updateType,
  effectiveDate,
  summaryChanges,
}: TermsPrivacyUpdateProps) => (
  <Html>
    <Head />
    <Preview>Important Legal Update - Find Your Mentor</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={h1}>Legal Notice</Heading>
          <Text style={headerText}>Find Your Mentor</Text>
        </Section>

        <Section style={content}>
          <Text style={greeting}>Dear {recipientName},</Text>
          
          <Text style={paragraph}>
            We are writing to inform you of important updates to our{' '}
            {updateType === 'terms' && 'Terms of Service'}
            {updateType === 'privacy' && 'Privacy Policy'}
            {updateType === 'both' && 'Terms of Service and Privacy Policy'}
            .
          </Text>

          <Section style={noticeBox}>
            <Text style={noticeText}>
              <strong>Effective Date:</strong> {effectiveDate}
            </Text>
          </Section>

          <Text style={paragraph}>
            <strong>Summary of Changes:</strong>
          </Text>
          
          {summaryChanges.map((change, index) => (
            <Text key={index} style={bulletPoint}>• {change}</Text>
          ))}

          <Hr style={divider} />

          <Text style={paragraph}>
            <strong>Your Rights and Options:</strong>
          </Text>
          
          <Text style={bulletPoint}>
            • Review the complete updated documents on our website
          </Text>
          <Text style={bulletPoint}>
            • Contact us with any questions or concerns
          </Text>
          <Text style={bulletPoint}>
            • Withdraw consent or close your account if you disagree with changes
          </Text>

          <Section style={linkSection}>
            <Text style={linkText}>
              <Link href="https://findyourmentor.com/terms" style={legalLink}>
                View Terms of Service
              </Link>
              {' • '}
              <Link href="https://findyourmentor.com/privacy" style={legalLink}>
                View Privacy Policy
              </Link>
            </Text>
          </Section>

          <Text style={paragraph}>
            By continuing to use Find Your Mentor after the effective date, 
            you acknowledge that you have read, understood, and agree to be 
            bound by the updated terms.
          </Text>

          <Text style={paragraph}>
            If you have any questions about these changes, please contact 
            our legal team at legal@findyourmentor.com.
          </Text>
        </Section>

        <Section style={footer}>
          <Text style={footerText}>
            This is a required legal notification. Please do not reply to this email.
          </Text>
          <Text style={footerText}>
            Find Your Mentor, Inc.<br />
            Legal Department<br />
            legal@findyourmentor.com
          </Text>
          <Hr style={footerDivider} />
          <Text style={disclaimerText}>
            This email contains important legal information. Please retain 
            this notice for your records.
          </Text>
        </Section>
      </Container>
    </Body>
  </Html>
)

export default TermsPrivacyUpdate

const main = {
  backgroundColor: '#ffffff',
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '0',
  border: '1px solid #e5e7eb',
  maxWidth: '600px',
}

const header = {
  padding: '24px',
  backgroundColor: '#1f2937',
  textAlign: 'center' as const,
}

const h1 = {
  color: '#ffffff',
  fontSize: '24px',
  fontWeight: '700',
  margin: '0 0 8px',
  textAlign: 'center' as const,
}

const headerText = {
  color: '#9ca3af',
  fontSize: '16px',
  fontWeight: '500',
  margin: '0',
  textAlign: 'center' as const,
}

const content = {
  padding: '32px 24px',
}

const greeting = {
  color: '#1f2937',
  fontSize: '16px',
  fontWeight: '500',
  margin: '0 0 24px',
}

const paragraph = {
  color: '#374151',
  fontSize: '16px',
  lineHeight: '1.6',
  margin: '16px 0',
}

const noticeBox = {
  backgroundColor: '#fef2f2',
  border: '1px solid #fca5a5',
  borderRadius: '6px',
  padding: '16px',
  margin: '24px 0',
}

const noticeText = {
  color: '#991b1b',
  fontSize: '16px',
  fontWeight: '600',
  margin: '0',
}

const bulletPoint = {
  color: '#374151',
  fontSize: '16px',
  margin: '8px 0',
  lineHeight: '1.5',
  paddingLeft: '8px',
}

const divider = {
  borderColor: '#e5e7eb',
  margin: '32px 0',
}

const linkSection = {
  textAlign: 'center' as const,
  margin: '32px 0',
  padding: '20px',
  backgroundColor: '#f9fafb',
  borderRadius: '6px',
}

const linkText = {
  color: '#374151',
  fontSize: '16px',
  margin: '0',
}

const legalLink = {
  color: '#1e3a8a',
  textDecoration: 'underline',
  fontWeight: '600',
}

const footer = {
  borderTop: '1px solid #e5e7eb',
  padding: '24px',
  backgroundColor: '#f9fafb',
}

const footerText = {
  color: '#6b7280',
  fontSize: '14px',
  lineHeight: '1.5',
  margin: '8px 0',
  textAlign: 'center' as const,
}

const footerDivider = {
  borderColor: '#e5e7eb',
  margin: '16px 0',
}

const disclaimerText = {
  color: '#9ca3af',
  fontSize: '12px',
  lineHeight: '1.4',
  margin: '8px 0',
  textAlign: 'center' as const,
  fontStyle: 'italic',
}