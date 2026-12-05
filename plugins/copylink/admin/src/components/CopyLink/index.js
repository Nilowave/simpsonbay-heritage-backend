import React, { useEffect, useState } from "react";
import * as S from "./index.styles";
import CopyIcon from "../../assets/icons/copy.svg";
import {
  request,
  useContentManagerEditViewDataManager,
} from "strapi-helper-plugin";

const CopyLink = (props) => {
  const {
    allLayoutData,
    isCreatingEntry,
    modifiedData,
  } = useContentManagerEditViewDataManager();

  const recordId = modifiedData && modifiedData.id;
  const isInvite =
    Boolean(
      allLayoutData &&
        allLayoutData.contentType &&
        allLayoutData.contentType.uid === "application::invite.invite"
    ) || Boolean(modifiedData && "invite_link" in modifiedData);

  const [isSending, setIsSending] = useState(false);
  const [emailStatus, setEmailStatus] = useState({
    sent: Boolean(modifiedData && modifiedData.email_sent),
    sentAt: (modifiedData && modifiedData.email_sent_at) || null,
    error: (modifiedData && modifiedData.email_error) || null,
  });

  useEffect(() => {
    setEmailStatus({
      sent: Boolean(modifiedData && modifiedData.email_sent),
      sentAt: (modifiedData && modifiedData.email_sent_at) || null,
      error: (modifiedData && modifiedData.email_error) || null,
    });
  }, [
    recordId,
    modifiedData && modifiedData.email_sent,
    modifiedData && modifiedData.email_sent_at,
    modifiedData && modifiedData.email_error,
  ]);

  const handleCopyClick = () => {
    const key = props.placeholder || "link";
    const linkValue =
      modifiedData &&
      (modifiedData[key] || modifiedData.invite_link || modifiedData.link);

    if (linkValue) {
      navigator.clipboard.writeText(linkValue).then(() => {
        strapi.notification.toggle({
          type: "success",
          message: "Link copied to clipboard",
        });
      });
    } else {
      strapi.notification.toggle({
        type: "warning",
        message: "There is no link to copy",
      });
    }
  };

  const handleResendClick = async () => {
    if (!recordId || isSending) {
      return;
    }

    setIsSending(true);
    try {
      const response = await request(`/copylink/resend-invite/${recordId}`, {
        method: "POST",
      });

      setEmailStatus({
        sent: Boolean(response && response.email_sent),
        sentAt: (response && response.email_sent_at) || new Date().toISOString(),
        error: null,
      });

      strapi.notification.toggle({
        type: "success",
        message:
          modifiedData && modifiedData.email
            ? `Invite email resent to ${modifiedData.email}`
            : "Invite email resent",
      });
    } catch (err) {
      const payload = err && err.response && err.response.payload;
      const errMessage =
        (payload &&
          (typeof payload.message === "string"
            ? payload.message
            : Array.isArray(payload.message) &&
              payload.message[0] &&
              payload.message[0].messages &&
              payload.message[0].messages[0] &&
              payload.message[0].messages[0].message)) ||
        (err && err.message) ||
        "Failed to resend invite email";

      setEmailStatus((prev) => ({
        sent: false,
        sentAt: prev.sentAt,
        error: errMessage,
      }));

      strapi.notification.toggle({
        type: "warning",
        message: errMessage,
      });
    } finally {
      setIsSending(false);
    }
  };

  const formattedSentAt = emailStatus.sentAt
    ? new Date(emailStatus.sentAt).toLocaleString()
    : null;

  return (
    <S.Wrapper>
      <div>
        <p>{isInvite ? "Invite link & actions" : "Copy link"}</p>
        <S.ActionsRow>
          <S.SButton onClick={handleCopyClick} type="button">
            Copy link <img src={CopyIcon} alt="Copy icon" />
          </S.SButton>

          {isInvite && !isCreatingEntry && recordId && (
            <S.SButton
              bgColor="#007eff"
              disabled={isSending || Boolean(modifiedData && modifiedData.confirmed)}
              onClick={handleResendClick}
              type="button"
            >
              {isSending ? "Sending..." : "Resend invite"}
            </S.SButton>
          )}
        </S.ActionsRow>
      </div>

      {isInvite && (
        <S.StatusBox>
          {isCreatingEntry || !recordId ? (
            <S.MetaText>
              Invite email will be sent automatically when you save.
            </S.MetaText>
          ) : (
            <>
              <S.StatusRow>
                <S.StatusBadge
                  variant={
                    emailStatus.sent
                      ? "success"
                      : emailStatus.error
                      ? "error"
                      : "neutral"
                  }
                >
                  {emailStatus.sent
                    ? "Invite sent"
                    : emailStatus.error
                    ? "Send failed"
                    : "Not sent"}
                </S.StatusBadge>

                {formattedSentAt && (
                  <S.MetaText>Last sent: {formattedSentAt}</S.MetaText>
                )}

                {modifiedData && modifiedData.confirmed && (
                  <S.MetaText>(Invite already accepted)</S.MetaText>
                )}
              </S.StatusRow>

              {emailStatus.error && (
                <S.ErrorText>Error: {emailStatus.error}</S.ErrorText>
              )}
            </>
          )}
        </S.StatusBox>
      )}
    </S.Wrapper>
  );
};

export default CopyLink;
